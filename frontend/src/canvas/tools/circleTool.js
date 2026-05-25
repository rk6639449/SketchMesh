class CircleTool {

    constructor(
        ctx
    ) {

        this.ctx = ctx;

        this.startX = 0;

        this.startY = 0;

        this.snapshot = null;
    }

    start(x, y) {

        this.startX = x;

        this.startY = y;

        // SAVE CANVAS STATE
        this.snapshot =
            this.ctx.getImageData(
                0,
                0,
                this.ctx.canvas.width,
                this.ctx.canvas.height
            );
    }

    move(x, y) {

        // RESTORE CLEAN CANVAS
        this.ctx.putImageData(
            this.snapshot,
            0,
            0
        );

        const radius =
            Math.sqrt(
                Math.pow(
                    x - this.startX,
                    2
                ) +
                Math.pow(
                    y - this.startY,
                    2
                )
            );

        this.ctx.beginPath();

        this.ctx.strokeStyle =
            "black";

        this.ctx.lineWidth =
            3;

        this.ctx.arc(
            this.startX,
            this.startY,
            radius,
            0,
            Math.PI * 2
        );

        this.ctx.stroke();
    }

    end() {

        this.ctx.closePath();
    }

    getShape(x, y) {

    const radius =
        Math.sqrt(
            Math.pow(
                x - this.startX,
                2
            ) +
            Math.pow(
                y - this.startY,
                2
            )
        );

    return {

        type: "circle",

        data: {

            x:
                this.startX,

            y:
                this.startY,

            radius,
        },
    };
}
}

export default CircleTool;