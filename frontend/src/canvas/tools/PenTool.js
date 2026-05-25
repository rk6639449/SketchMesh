class PenTool {

    constructor(
        ctx,
        options = {}
    ) {

        this.ctx = ctx;

        this.color =
            options.color ||
            "black";

        this.size =
            options.size ||
            3;
    }

    start(x, y) {

        // RESET PATH
        this.ctx.beginPath();

        // FULL CONTEXT RESET
        this.ctx.globalCompositeOperation =
            "source-over";

        this.ctx.strokeStyle =
            this.color;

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
    }
}

export default PenTool;