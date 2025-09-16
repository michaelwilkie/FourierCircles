class Circle
{
    constructor(x, y, r, rotationRate=1, color="white")
    {
        this.rotationRate = rotationRate;
        this.pos = new Point(x, y);
        this.r = r;
        this.color = color;
    }
    draw(camera)
    {
        ctx.strokeStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.pos.x - camera.x, this.pos.y - camera.y, this.r, 0, 2 * Math.PI);
        ctx.stroke();
    }
}