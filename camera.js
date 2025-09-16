class Camera
{
    constructor()
    {
        this.x = 0;
        this.y = 0;
        this.width  = canvas.width  ;
        this.height = canvas.height ;
        this.zoomdelta        = 0.25;
        this.zoomx            = 1   ;
        this.zoomy            = 1   ;
        this.currentzoomx     = 1   ; // keeps track of zoom 
        this.currentzoomy     = 1   ; // keeps track of zoom
    }
    setZoom(zoomx, zoomy)
    {
        ctx.scale(this.zoomx + zoomx, this.zoomy + zoomy);
        this.currentzoomx += zoomx;
        this.currentzoomy += zoomy;
    }
    update(bEditMode=false)
    {
        // Center the camera around the followme object
        // +---------------------canvas.width----------------------+    
        // | camera.x, camera.y                x zoom factor: zoomx|
        // |                                   y zoom factor: zoomy|
        // |   +-----canvas.w / zoomx--------+                     |
        // |   |                             |                     |
        // |   |                             |                     |
        // |   |      player.x,player.y      |canvas.height / zoomy|   canvas.height
        // |   |                             |                     |
        // |   |                             |                     |
        // |   +-----------------------------+                     |
        // |                                                       |
        // +-------------------------------------------------------+
        this.width  = canvas.width  / this.zoomx;
        this.height = canvas.height / this.zoomx;

        if (!bEditMode)
        {
            this.x = this.width  / 2;
            this.y = this.height / 2;
        }

        // Keep the camera within bounds
        if (this.x < 0)                          this.x = 0;
        if (this.y < 0)                          this.y = 0;
        if (this.x > level.width  - this.width ) this.x = level.width  - this.width ;
        if (this.y > level.height - this.height) this.y = level.height - this.height;
    }
}