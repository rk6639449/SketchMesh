import {
    useRef,
    useEffect,
    useState,
    forwardRef,
    useImperativeHandle,
} from "react";
import PenTool
    from "./tools/PenTool";
import EraserTool
    from "./tools/EraserTool";
import RectangleTool
    from "./tools/RectangleTool";
import CircleTool
    from "./tools/CircleTool";
import socket
    from "../services/socket";

import renderScene
    from "./renderer/renderScene";

import throttle
    from "lodash/throttle";

import * as Y
    from "yjs";

const InfiniteCanvas = forwardRef(({ activeTool, roomId, }, ref) => {
    const whiteboardRef =
        useRef(null);

    const canvasRef =
        useRef(null);

    const contextRef =
        useRef(null);


    const toolRef =
        useRef(null);
    const lastPoint =
        useRef(null);
    const currentPoint =
        useRef(null);

    const [viewport,
        setViewport] =
        useState({

            x: 0,
            y: 0,

            scale: 1,
        });

    const [isPanning,
        setIsPanning] =
        useState(false);

    const panStart =
        useRef({
            x: 0,
            y: 0,
        });

    const [spacePressed,
        setSpacePressed] =
        useState(false);

    useEffect(() => {

        const handleKeyDown =
            (e) => {

                if (
                    e.code === "Space"
                ) {

                    setSpacePressed(
                        true
                    );
                }
            };

        const handleKeyUp =
            (e) => {

                if (
                    e.code === "Space"
                ) {

                    setSpacePressed(
                        false
                    );
                }
            };

        window.addEventListener(
            "keydown",
            handleKeyDown
        );

        window.addEventListener(
            "keyup",
            handleKeyUp
        );

        return () => {

            window.removeEventListener(
                "keydown",
                handleKeyDown
            );

            window.removeEventListener(
                "keyup",
                handleKeyUp
            );
        };

    }, []);

    const [scene,
        setScene] =
        useState([]);

    const ydocRef =
        useRef(
            new Y.Doc()
        );

    const ySceneRef =
        useRef(

            ydocRef.current.getArray(
                "scene"
            )
        );

    const [isDrawing,
        setIsDrawing] =
        useState(false);

    useEffect(() => {

        const canvas =
            canvasRef.current;

        const context =
            canvas.getContext("2d");

        // BOARD SIZE
        canvas.width = 1000;

        canvas.height = 650;

        // BACKGROUND
        context.fillStyle =
            "white";

        context.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        // DRAW STYLE
        context.lineCap =
            "round";

        context.strokeStyle =
            "black";

        context.lineWidth =
            3;

        contextRef.current =
            context;
        toolRef.current =
            new PenTool(
                context,
                {
                    color: "black",
                    size: 3,
                }
            );

    }, []);
    useEffect(() => {

        if (!contextRef.current)
            return;

        switch (activeTool) {

            case "pen":

                toolRef.current =
                    new PenTool(
                        contextRef.current,
                        {
                            color: "black",
                            size: 3,
                        }
                    );

                break;

            case "eraser":

                toolRef.current =
                    new EraserTool(
                        contextRef.current,
                        {
                            size: 20,
                        }
                    );

                break;
            case "rectangle":

                toolRef.current =
                    new RectangleTool(
                        contextRef.current
                    );

                break;
            case "circle":

                toolRef.current =
                    new CircleTool(
                        contextRef.current
                    );

                break;

            default:

                toolRef.current =
                    new PenTool(
                        contextRef.current
                    );
        }

    }, [activeTool]);
    useEffect(() => {

        const handleRemoteAction =
            (action) => {

                ySceneRef.current.push([
                    action
                ]);
            };

        socket.on(
            "draw-action",
            handleRemoteAction
        );

        return () => {

            socket.off(
                "draw-action",
                handleRemoteAction
            );
        };

    }, []);

    useEffect(() => {

        const yScene =
            ySceneRef.current;

        const observer =
            () => {

                setScene(
                    yScene.toArray()
                );
            };

        yScene.observe(
            observer
        );

        return () => {

            yScene.unobserve(
                observer
            );
        };

    }, []);

    useEffect(() => {

        if (!contextRef.current)
            return;

        renderScene(
            contextRef.current,
            scene
        );

    }, [scene]);

    useEffect(() => {

        const handleLoadScene =
            (sceneData) => {

                const yScene =
                    ySceneRef.current;

                // CLEAR OLD DATA
                yScene.delete(
                    0,
                    yScene.length
                );

                // LOAD NEW DATA
                yScene.push(
                    sceneData
                );
            };

        socket.on(
            "load-scene",
            handleLoadScene
        );

        return () => {

            socket.off(
                "load-scene",
                handleLoadScene
            );
        };

    }, []);


    const startDrawing =
        ({ nativeEvent }) => {

            // PAN MODE
            if (spacePressed) {

                setIsPanning(true);

                panStart.current = {

                    x: nativeEvent.clientX,

                    y: nativeEvent.clientY,
                };

                return;
            }

            const {
                offsetX,
                offsetY,
            } = nativeEvent;

            lastPoint.current = {
                x: offsetX,
                y: offsetY,
            };

            toolRef.current.start(
                offsetX,
                offsetY
            );

            setIsDrawing(true);
        };

    const finishDrawing =
        () => {
            if (isPanning) {

                setIsPanning(false);

                return;
            }

            if (!isDrawing)
                return;

            toolRef.current.end();

            // RECTANGLE / CIRCLE
            if (
                activeTool === "rectangle" ||
                activeTool === "circle"
            ) {

                const shape =
                    toolRef.current.getShape(
                        currentPoint.current.x,
                        currentPoint.current.y
                    );

                // LOCAL YJS UPDATE
                ySceneRef.current.push([
                    shape
                ]);

                // SOCKET SYNC
                socket.emit(
                    "draw-action",
                    {
                        roomId,
                        action: shape,
                    }
                );
            }

            setIsDrawing(false);
        };


    const throttledEmit =
        useRef(

            throttle(
                (
                    payload
                ) => {

                    socket.emit(
                        "draw-action",
                        payload
                    );

                },

                16
            )
        ).current;

    const draw =
        ({ nativeEvent }) => {


            // PAN MODE

            if (isPanning) {

                const dx =
                    nativeEvent.clientX -
                    panStart.current.x;

                const dy =
                    nativeEvent.clientY -
                    panStart.current.y;

                setViewport(
                    (prev) => ({

                        ...prev,

                        x:
                            prev.x + dx,

                        y:
                            prev.y + dy,
                    })
                );

                panStart.current = {

                    x: nativeEvent.clientX,

                    y: nativeEvent.clientY,
                };

                return;
            }


            // DRAW MODE
            if (!isDrawing)
                return;

            const {
                offsetX,
                offsetY,
            } = nativeEvent;

            // LOCAL DRAW
            toolRef.current.move(
                offsetX,
                offsetY
            );

            currentPoint.current = {
                x: offsetX,
                y: offsetY,
            };


            // PEN + ERASER SYNC
            if (
                activeTool === "pen" ||
                activeTool === "eraser"
            ) {

                const action = {

                    type: activeTool,

                    data: {

                        x1:
                            lastPoint.current.x,

                        y1:
                            lastPoint.current.y,

                        x2:
                            offsetX,

                        y2:
                            offsetY,

                        color: "black",

                        size:
                            activeTool === "eraser"
                                ? 20
                                : 3,
                    },
                };

                // LOCAL YJS UPDATE
                ySceneRef.current.push([
                    action
                ]);

                // SOCKET SYNC
                throttledEmit({

                    roomId,

                    action,
                });
            }

            lastPoint.current = {
                x: offsetX,
                y: offsetY,
            };
        };


    const handleWheel =
        (e) => {

            e.preventDefault();

            const zoomSpeed =
                0.1;

            setViewport(
                (prev) => ({

                    ...prev,

                    scale:
                        e.deltaY < 0
                            ? prev.scale + zoomSpeed
                            : Math.max(
                                0.2,
                                prev.scale -
                                zoomSpeed
                            ),
                })
            );
        };

    useImperativeHandle(
        ref,
        () => ({

            downloadImage: () => {

                const canvas =
                    canvasRef.current;

                if (!canvas)
                    return;

                const link =
                    document.createElement(
                        "a"
                    );

                link.download =
                    "whiteboard.png";

                link.href =
                    canvas.toDataURL(
                        "image/png"
                    );

                link.click();
            },
        })
    );

    return (

        <div
            className="
                flex-1
                bg-slate-900
                overflow-hidden
                flex
                items-center
                justify-center
                relative
            "
        >

            {/* BOARD */}
            <div
                ref={whiteboardRef}
                className="
                    relative
                    bg-white
                    rounded-2xl
                    shadow-2xl
                    border
                    border-slate-300
                "
                style={{
                    width: "1000px",
                    height: "650px",

                    transform: `
        translate(
            ${viewport.x}px,
            ${viewport.y}px
        )
        scale(${viewport.scale})
    `,

                    transformOrigin:
                        "center center",

                    transition:
                        isPanning
                            ? "none"
                            : "transform 0.05s linear",
                }}
            >

                <canvas
                    ref={canvasRef}
                    className="
                        w-full
                        h-full
                        rounded-2xl
                        cursor-crosshair
                        block
                    "
                    onMouseDown={
                        startDrawing
                    }
                    onMouseUp={
                        finishDrawing
                    }
                    onMouseLeave={
                        finishDrawing
                    }
                    onMouseMove={
                        draw
                    }

                    onWheel={handleWheel}
                />

            </div>
        </div>
    );
})
export default InfiniteCanvas;