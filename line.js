class Line
{
    constructor(srcx, srcy, dstx, dsty, color=LINE_COLOR)
    {
        this.src = new Point(srcx, srcy);
        this.dst = new Point(dstx, dsty);
        this.color = color;
    }
    draw(camera)
    {
        ctx.strokeStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(this.src.x - camera.x, this.src.y - camera.y);
        ctx.lineTo(this.dst.x - camera.x, this.dst.y - camera.y);
        ctx.stroke();
    }
}