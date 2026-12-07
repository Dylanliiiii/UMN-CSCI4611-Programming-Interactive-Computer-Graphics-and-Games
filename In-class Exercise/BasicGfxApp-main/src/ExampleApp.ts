/** CSci-4611 Example Code
 * Copyright 2023+ Regents of the University of Minnesota
 * Please do not distribute beyond the CSci-4611 course
 */

import * as gfx from 'gophergfx'


export class ExampleApp extends gfx.GfxApp
{   
    // private rect = gfx.Geometry2Factory.createRect(0.15,0.15);
    // private rect1 = gfx.Geometry2Factory.createRect(0.2,0.2);
    // private rect2 = gfx.Geometry2Factory.createRect(0.2,0.2);
    // private rect3 = gfx.Geometry2Factory.createRect(1,0.1);
    private Startangle = Math.PI/4;
    private Endangle = Math.PI * 2 - Math.PI/4;
    private Pacman = gfx.Geometry2Factory.createPieSlice(0.1,this.Startangle,this.Endangle);
    private mouthopen = true;
    private currentDirection = "";
    private move_status = true;
    private dots = gfx.Geometry2Factory.createCircle(0.02);
    

    // --- Create the ExampleApp class ---
    constructor()
    {
        // initialize the base class gfx.GfxApp
        super();
        
    }


    // --- Initialize the graphics scene ---
    createScene(): void 
    {
        this.dots.position.x = 2*Math.random()-1;
        this.dots.position.y = 2*Math.random()-1;
        this.Pacman.material.color = gfx.Color.YELLOW;
        this.dots.material.color = gfx.Color.YELLOW;
        this.scene.add(this.Pacman);
        this.scene.add(this.dots);
        
    }

    // --- Update is called once each frame by the main graphics loop ---
    update(deltaTime: number): void 
    {
        const mouthspeed = 9; //控制嘴巴开闭动画速度
        const max_angle = Math.PI/4;
        const min_angle = 0;
        const movespeed = 0.02;

        if(this.mouthopen){
            this.Startangle -= mouthspeed*deltaTime;
            this.Endangle += mouthspeed*deltaTime;
            if(this.Startangle <= min_angle){
                this.mouthopen = false;
            }
        }
        else if(!this.mouthopen){
            this.Startangle += mouthspeed*deltaTime;
            this.Endangle -= mouthspeed*deltaTime;
            if(this.Startangle >= max_angle){
                this.mouthopen = true;
            }
        }

        const tempPacman = gfx.Geometry2Factory.createPieSlice(0.1,this.Startangle,this.Endangle);
        const newdots = gfx.Geometry2Factory.createCircle(0.02);

        this.Pacman.setVertices(tempPacman.getVertices());
        
        if(this.move_status){
            switch (this.currentDirection) {  
                case 'up':  
                    this.Pacman.position.y += movespeed;  
                    this.Pacman.rotation = Math.PI / 2;  
                    // this.currentDirection = "";
                    break;  
                case 'down':  
                    this.Pacman.position.y -= movespeed;  
                    this.Pacman.rotation = -Math.PI / 2;
                    // this.currentDirection = "";
                    break;  
                case 'left':  
                    this.Pacman.position.x -= movespeed;  
                    this.Pacman.rotation = Math.PI;  
                    // this.currentDirection = "";
                    break;  
                case 'right':  
                    this.Pacman.position.x += movespeed;  
                    this.Pacman.rotation = 0; 
                    // this.currentDirection = "";
                    break;
            }

            if((this.Pacman.position.x-0.1 <= this.dots.position.x &&  this.dots.position.x <= this.Pacman.position.x+0.1)&&(this.Pacman.position.y-0.1<= this.dots.position.y && this.dots.position.y <= this.Pacman.position.y+0.1)){
                this.dots.position.x = 2 * Math.random() - 1;  
                this.dots.position.y = 2 * Math.random() - 1; 
            }
            
        

        }  

        if(this.Pacman.position.x > 1){
            this.Pacman.position.x = -1;
        }
        if(this.Pacman.position.x < -1){
            this.Pacman.position.x = 1;
        }
        if(this.Pacman.position.y > 1){
            this.Pacman.position.y = -1;
        }
        if(this.Pacman.position.y < -1){
            this.Pacman.position.y = 1;
        }
        
    }

    onKeyDown(event: KeyboardEvent): void{
        switch(event.key){
            case 'ArrowUp':
                this.currentDirection = "up";
                break;
            case 'ArrowDown':
                this.currentDirection = "down";
                break;
            case 'ArrowLeft':
                this.currentDirection = "left";
                break;
            case 'ArrowRight':
                this.currentDirection = "right";
                break;
            case ' ':
                if(this.move_status) this.move_status = false;
                else this.move_status = true;
        }
        console.log(event.key);
    }

}
