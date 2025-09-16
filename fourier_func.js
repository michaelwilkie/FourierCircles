"use strict";
// html objects
var canvas;
var ctx;

// copy of html canvas data, used to draw and hide lines
var previous_canvas_frame = null;
var first_canvas_frame    = null;

// lists
var circle_list = [];
var line_list   = [];

// testing
var a = new Circle(300, 300, 10);
var b = new Circle(320, 300, 10);
var c = new Circle(340, 300, 10);

// camera
var camera;

// for line drawing
var lastposition;
var currentposition;

// for displaying
var SHOW_LINES   = true ;
var SHOW_CIRCLES = true ;
var MAX_CIRCLES  = 5    ;
var MAX_LINES    = 2000 ;
var LINE_COLOR   = "red";

window.onkeydown = function(e)
{
    var key = e.keyCode ? e.keyCode : e.which;
    if (key == 73){ camera.setZoom( camera.zoomdelta,  camera.zoomdelta); previous_canvas_frame = null;} // i
    if (key == 79){ camera.setZoom(-camera.zoomdelta, -camera.zoomdelta); previous_canvas_frame = null;} // o
}

// frame updating
var vendors = ['webkit', 'moz'];
for (var x = 0; x < vendors.length && !window.requestAnimationFrame; ++x) 
{
    window.requestAnimationFrame = window[vendors[x] + 'RequestAnimationFrame'];
    window.cancelAnimationFrame = window[vendors[x] + 'CancelAnimationFrame'] || window[vendors[x] + 'CancelRequestAnimationFrame'];
}

$(document).ready(function () 
{
    canvas  = $("#myCanvas")[0];
    ctx     = $("#myCanvas")[0].getContext("2d");

    //ctx.globalCompositeOperation = 'multiply';
    ctx.globalCompositeOperation = 'source-over';

    camera = new Camera();

    // save the empty frame to be able to "hide" the lines
    first_canvas_frame = ctx.getImageData(0, 0, canvas.width, canvas.height);

    changeSettings();

    main();
});
$(":checkbox").change(function()
{
    SHOW_LINES      = !$("#hide_lines_input"     ).prop("checked");
    SHOW_CIRCLES    = !$("#hide_circles_input"   ).prop("checked");
});
/////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                          changeSettings                                             //
// Take data from HTML objects and update the program parameters.                                      //
// num_circles              : the number of circles to be displayed.                                   //
// rotate_rotate            : how fast the circles are allowed to rotate (I think it's in degrees).    //
// max_radius               : how big any circle is allowed to be.                                     //
// min_radius               : how small any circle is allowed to be.                                   //
// LINE_COLOR               : string containing the line color.                                        //
// one_direction            : checkbox determining whether all circles will go one direction.          //
// no_rotation_randomization: checkbox determining whether all the circles will vary in rotation rate. //
//                                                                                                     //
// Return value:                                                                                       //
//    none                                                                                             //
/////////////////////////////////////////////////////////////////////////////////////////////////////////
function changeSettings()
{
    var num_circles   =        $("#numCircles_input").val() ;
    var rotation_rate =        $("#rotRate_input"   ).val() ;
    var max_radius    = Number($("#max_radius_input").val());
    var min_radius    = Number($("#min_radius_input").val());
    LINE_COLOR        =        $("#line_color_input").val() ;

    var one_direction             = $("#one_direction_sucks_input"      ).prop("checked");
    var no_rotation_randomization = $("#no_rotation_randomization_input").prop("checked");

    generateCircles(num_circles, rotation_rate, min_radius, max_radius, one_direction, no_rotation_randomization);
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                          generateCircles                                                 //
// Appends to the list of circles with predetermined number, rotation rate, size, and directional movement. //
//                                                                                                          //
// Return value                                                                                             //
//    none                                                                                                  //
//////////////////////////////////////////////////////////////////////////////////////////////////////////////
function generateCircles(
            n, 
            anglerate, 
            min_size=10, 
            max_size=30, 
            one_direction=false, 
            no_rotation_randomization=false)
{
    previous_canvas_frame = null;
    line_list = [];
    circle_list = [];
    for (var i = 0; i < n; i++)
    {
        // pick a random radius for my new circle
        var r = rand(min_size, max_size);

        // determine if I checked the 'no randomized rotation' checkbox
        var anglerate_randomizer;
        if (!no_rotation_randomization)
        {
            // get random angle rate between 10 and 20 (inclusive)
            anglerate_randomizer = rand(3, 21);
        }
        else
        {
            anglerate_randomizer = 10;
        }

        // determine if I checked the 'All one direction" checkbox
        var angle_direction;
        if (!one_direction)
        {
            angle_direction = rand(1, 2) == 2 ? 1 : -1; // randomly get 1 or -1
        }
        else
        {
            angle_direction = 1;
        }
        if (i != 0)
        {
            // everything not the first element, add all parent's radii, place in the middle, choose direction to rotate, and speed
            circle_list.push(new Circle(
                             addPreviousRadii(i - 1) + canvas.width / 2,
                             canvas.height / 2,
                             r,
                             angle_direction * anglerate / anglerate_randomizer)
                            );
        }
        else
        {
            // first element, put in middle, no rotation
            circle_list.push(new Circle(
                             canvas.width  / 2,
                             canvas.height / 2,
                             r,
                             angle_direction * anglerate / anglerate_randomizer)
                            );
        }
    }
    // set the color of the last circle
    circle_list[circle_list.length - 1].color = LINE_COLOR;
}
/////////////////////////////////////////////////////////////////////
//                          rand                                   //
// Creates a random number between min and max.                    //
// If max is the same as or smaller than min, then it returns min. //
//                                                                 //
// Return value                                                    //
//    number                                                       //
/////////////////////////////////////////////////////////////////////
function rand(min, max, oldversion=false)
{
    if (!oldversion)
    {
        var ret_val = Number(Math.floor(Math.random() * (max - min + 1)) + min);

        return ret_val;
    }
    else
    {
        if (max <= min)
        {
            return max;
        }
        return Math.floor((Math.random() * max) + min);
    }
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                  rotateParoundQ                                                   //
// Rotates point 'p' around point 'q' by 'angle' degrees.                                                            //
//                                                                                                                   //
// Return value                                                                                                      //
//     Point                                                                                                         //
//                                                                                                                   //
// Source                                                                                                            //
// https://www.gamefromscratch.com/post/2012/11/24/GameDev-math-recipes-Rotating-one-point-around-another-point.aspx //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function rotateParoundQ(p, q, angle)
{
    angle *= (Math.PI/180); 

    var rotatedX = Math.cos(angle) * (p.x - q.x) - Math.sin(angle) * (p.y - q.y) + q.x;
    var rotatedY = Math.sin(angle) * (p.x - q.x) + Math.cos(angle) * (p.y - q.y) + q.y;

    return new Point(rotatedX, rotatedY);
}
/////////////////////////////////////////////////////////////////////////////////////
//                            addPreviousRotationRates                             //
// Goes thru the circle list and sums up all their rotations from index and before //
//                                                                                 //
// Return value                                                                    //
//     number                                                                      //
/////////////////////////////////////////////////////////////////////////////////////
function addPreviousRotationRates(index)
{
    var sum = 0;
    for (var i = index; i >= 0; i--)
    {
        sum += circle_list[i].rotationRate;
    }
    return sum;
}
/////////////////////////////////////////////////////////////////////////////////
//                              addPreviousRadii                               //
// Goes thru the circle list and sums up all their radii from index and before //
//                                                                             //
// Return value                                                                //
//     number                                                                  //
/////////////////////////////////////////////////////////////////////////////////
function addPreviousRadii(index)
{
    var sum = 0;
    for (var i = index; i >= 0; i--)
    {
        sum += circle_list[i].r * 2;
    }
    return sum;
}
////////////////////////////////////////////////
//                  clearCanvas               //
// Erases data saved from the previous frames //
//                                            //
// Return value                               //
//     none                                   //
////////////////////////////////////////////////
function clearCanvas()
{
    previous_canvas_frame = first_canvas_frame;
}
//////////////////////////////////////////////////////////
//                         main                         //
// The main program where circles are drawn and updated //
//                                                      //
// Return value                                         //
//     none                                             //
//////////////////////////////////////////////////////////
function main()
{
    window.requestAnimationFrame(main);
    ctx.clearRect(0,0,canvas.width,canvas.width);

    // a more memory efficient way of drawing (from what I was trying to do before)
    if (SHOW_LINES && previous_canvas_frame != null)
    {
        ctx.putImageData(previous_canvas_frame, 0, 0);
    }
    else
    {
        ctx.putImageData(first_canvas_frame, 0, 0);
    }

    // get initial position of last circle
    lastposition = circle_list[circle_list.length - 1].pos;

    // start at 1 because all other circles are based off the first circle
    for (var i = 1; i < circle_list.length; i++)
    {
        // grab my position before I move around my parent circle
        var oldpos = circle_list[i].pos;

        // set my new position around my parent circle, taking into account all the parent circle's rotations
        circle_list[i].pos = rotateParoundQ(circle_list[i].pos, circle_list[i - 1].pos, addPreviousRotationRates(i - 1));

        // calculate how far I moved after going through the rotateParoundQ function
        var posdif = new Point(circle_list[i].pos.x - oldpos.x, circle_list[i].pos.y - oldpos.y);

        for (var j = i + 1; j < circle_list.length; j++)
        {
            // move all subsequent circles attached to me by how much I moved
            circle_list[j].pos = new Point(circle_list[j].pos.x + posdif.x, circle_list[j].pos.y + posdif.y);
        }
    }
    // get modified position of last circle
    currentposition = circle_list[circle_list.length - 1].pos;

    if (SHOW_LINES)
    {
        // this new Line is only here to put data on the canvas
        // don't really care about saving this line, other than that it gets drawn
        // so I won't be storing it to a variable, it will immediately be garbage collected
        (new Line(lastposition.x, lastposition.y, currentposition.x, currentposition.y)).draw(camera);

        // save the picture without the circles so they don't smear the canvas
        previous_canvas_frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }

    // draw all the circles if permitted
    if (SHOW_CIRCLES)
    {
        for (var i = 0; i < circle_list.length; i++)
        {
            circle_list[i].draw(camera);
        }
    }
}