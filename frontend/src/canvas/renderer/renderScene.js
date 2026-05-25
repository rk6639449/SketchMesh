export default function renderScene(
    ctx,
    sceneData
) {

    // CLEAR CANVAS
    ctx.clearRect(
        0,
        0,
        ctx.canvas.width,
        ctx.canvas.height
    );

    // WHITE BACKGROUND
    ctx.fillStyle =
        "white";

    ctx.fillRect(
        0,
        0,
        ctx.canvas.width,
        ctx.canvas.height
    );

    sceneData.forEach(
        (item) => {

            switch (item.type) {

                case "pen": {

                    const line =
                        item.data;

                    ctx.beginPath();

                    ctx.strokeStyle =
                        line.color;

                    ctx.lineWidth =
                        line.size;

                    ctx.lineCap =
                        "round";

                    ctx.moveTo(
                        line.x1,
                        line.y1
                    );

                    ctx.lineTo(
                        line.x2,
                        line.y2
                    );

                    ctx.stroke();

                    ctx.closePath();

                    break;
                }

                case "eraser": {

                    const line =
                        item.data;

                    ctx.beginPath();

                    ctx.globalCompositeOperation =
                        "destination-out";

                    ctx.lineWidth =
                        line.size;

                    ctx.lineCap =
                        "round";

                    ctx.moveTo(
                        line.x1,
                        line.y1
                    );

                    ctx.lineTo(
                        line.x2,
                        line.y2
                    );

                    ctx.stroke();

                    ctx.closePath();

                    ctx.globalCompositeOperation =
                        "source-over";

                    break;
                }

                case "rectangle": {

                    const rect =
                        item.data;

                    ctx.beginPath();

                    ctx.strokeStyle =
                        "black";

                    ctx.lineWidth =
                        3;

                    ctx.rect(
                        rect.x,
                        rect.y,
                        rect.width,
                        rect.height
                    );

                    ctx.stroke();

                    ctx.closePath();

                    break;
                }

                case "circle": {

                    const circle =
                        item.data;

                    ctx.beginPath();

                    ctx.strokeStyle =
                        "black";

                    ctx.lineWidth =
                        3;

                    ctx.arc(
                        circle.x,
                        circle.y,
                        circle.radius,
                        0,
                        Math.PI * 2
                    );

                    ctx.stroke();

                    ctx.closePath();

                    break;
                }
            }
        }
    );
}