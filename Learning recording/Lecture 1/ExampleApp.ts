/** CSci-4611 Example Code
 * Copyright 2023+ Regents of the University of Minnesota
 * Please do not distribute beyond the CSci-4611 course
 */

import * as gfx from 'gophergfx'


export class ExampleApp extends gfx.GfxApp
{   
    private rect = gfx.Geometry2Factory.createRect(0.15,0.15);
    private rect1 = gfx.Geometry2Factory.createRect(0.2,0.2);
    private rect2 = gfx.Geometry2Factory.createRect(0.2,0.2);
    private rect3 = gfx.Geometry2Factory.createRect(1,0.1);
    


    // --- Create the ExampleApp class ---
    constructor()
    {
        // initialize the base class gfx.GfxApp
        super();

    }


    // --- Initialize the graphics scene ---
    createScene(): void 
    {
        this.renderer.background = new gfx.Color(0.2,0.4,0.6);
        this.rect.material.color = gfx.Color.RED;
        this.rect1.position.x = 0.5;
        this.rect1.position.y = 0.5;
        // this.rect2.position.x = -0.5;
        // this.rect2.position.y = 0.5;
        // this.rect3.position.y = -0.3;
        this.scene.add(this.rect);
        // this.scene.add(this.rect1);
        // this.scene.add(this.rect2);
        // this.scene.add(this.rect3);
        console.log("Hello world");
    }

    // --- Update is called once each frame by the main graphics loop ---
    update(deltaTime: number): void 
    {
        this.rect.position.x += deltaTime;
        if(this.rect.position.x > 1){
            this.rect.position.x = -1;
        }
        this.rect.rotation = this.rect.position.x;
    }
}
