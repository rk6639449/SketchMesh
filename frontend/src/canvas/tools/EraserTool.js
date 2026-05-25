class EraserTool {

    constructor(
        ctx,
        options = {}
    ) {

        this.ctx = ctx;

        this.size =
            options.size ||
            20;
    }

    start(x, y) {

        // RESET PATH
        this.ctx.beginPath();

        // ERASE MODE
        this.ctx.globalCompositeOperation =
            "destination-out";

        this.ctx.lineWidth =
            this.size;

        this.ctx.lineCap =
            "round";

        this.ctx.lineJoin =
            "round";

        this.ctx.moveTo(x, y);
    }

    move(x, y) {

        this.ctx.lineTo(x, y);

        this.ctx.stroke();
    }

    end() {

        this.ctx.closePath();

        // RESTORE NORMAL DRAW MODE
        this.ctx.globalCompositeOperation =
            "source-over";
    }
}

export default EraserTool;