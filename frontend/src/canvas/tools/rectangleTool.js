class RectangleTool {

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

        const width =
            x - this.startX;

        const height =
            y - this.startY;

        this.ctx.beginPath();

        this.ctx.strokeStyle =
            "black";

        this.ctx.lineWidth =
            3;

        this.ctx.rect(
            this.startX,
            this.startY,
            width,
            height
        );

        this.ctx.stroke();
    }

    end() {

        this.ctx.closePath();
    }

    getShape(x, y) {

    return {

        type: "rectangle",

        data: {

            x:
                this.startX,

            y:
                this.startY,

            width:
                x - this.startX,

            height:
                y - this.startY,
        },
    };
}
}

export default RectangleTool;