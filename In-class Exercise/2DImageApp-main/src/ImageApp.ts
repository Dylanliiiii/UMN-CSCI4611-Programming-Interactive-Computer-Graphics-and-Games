/** CSci-4611 Example Code
 * Copyright 2023+ Regents of the University of Minnesota
 * Please do not distribute beyond the CSci-4611 course
 */

import * as gfx from 'gophergfx'
import { Image } from './Image';


export class ImageApp extends gfx.GfxApp
{   
    private statue: Image;
    private dog: Image;
    private img: Image | null;
    private time: number = 0;

    constructor() {
        // initialize the base class gfx.GfxApp
        super();

    }

    // --- Initialize the graphics scene ---
    createScene(): void {
        this.statue = new Image("assets/statue.png");
        this.dog = new Image("assets/dog.png");

        this.img = this.statue;

        this.scene.add(this.img);
    }
    
    // --- Update is called once each frame by the main graphics loop ---
    update(deltaTime: number): void {
        this.time += deltaTime;
        this.img.update();
    }

    colorRed(image : Image) : void {
        for (let i = 0; i < image.width; i++) {
            for (let j = 0; j < image.height; j++) {
                let pixel = image.getPixel(i,j);

                pixel.r = 0.6;
                pixel.g *= 0.8;
                pixel.b *= 0.8;
                pixel.a = 0.9;

                image.setPixel(i, j, pixel);
            }
        }
    }

    //二值化图像
    threshold(image : Image, value : number) : void {
        for (let i = 0; i < image.width; i++) {  
            for (let j = 0; j < image.height; j++) {  
                let pixel = image.getPixel(i, j);  
                let brightness = (pixel.r + pixel.g + pixel.b) / 3;  

                if (brightness > value) {  
                    pixel.r = 1.0;  
                    pixel.g = 1.0;  
                    pixel.b = 1.0;  
                } else {  
                    pixel.r = 0.0;  
                    pixel.g = 0.0;  
                    pixel.b = 0.0;  
                }  

                image.setPixel(i, j, pixel);  
            }  
        }
    }

    //灰度图像
    grayscale(image : Image) : void {
        for (let i = 0; i < image.width; i++) {  
            for (let j = 0; j < image.height; j++) {  
                let pixel = image.getPixel(i, j);  
                let gray = (pixel.r + pixel.g + pixel.b) / 3;  

                pixel.r = gray;  
                pixel.g = gray;  
                pixel.b = gray;  

                image.setPixel(i, j, pixel);  
            }  
        }
    }

    //滤镜
    channel(image : Image, color : gfx.Color) : void {
        for (let i = 0; i < image.width; i++) {  
            for (let j = 0; j < image.height; j++) {  
                let pixel = image.getPixel(i, j);  

                pixel.r *= color.r;  
                pixel.g *= color.g;  
                pixel.b *= color.b;  

                image.setPixel(i, j, pixel);  
            }  
        } 
    }
    
    //减少颜色数量
    quantize(image : Image, bins : number) : void {
        for (let i = 0; i < image.width; i++) {  
            for (let j = 0; j < image.height; j++) {  
                let pixel = image.getPixel(i, j);  

                pixel.r = Math.round(pixel.r * bins) / bins;  
                pixel.g = Math.round(pixel.g * bins) / bins;  
                pixel.b = Math.round(pixel.b * bins) / bins;  

                image.setPixel(i, j, pixel);  
            }  
        }
    }
    
    //饱和度
    saturate(image : Image, value : number) : void {
        for (let i = 0; i < image.width; i++) {  
            for (let j = 0; j < image.height; j++) {  
                let pixel = image.getPixel(i, j);  

                // 转换为 HSL 空间  
                let max = Math.max(pixel.r, pixel.g, pixel.b);  
                let min = Math.min(pixel.r, pixel.g, pixel.b);  
                let lightness = (max + min) / 2;  
                let saturation = max === min ? 0 : (lightness <= 0.5 ? (max - min) / (max + min) : (max - min) / (2 - max - min));  

                saturation *= value;  

                // 转换回 RGB 空间  
                // 简化处理：假设色相不变，仅调整饱和度  
                pixel.r = lightness + saturation * (pixel.r - lightness);  
                pixel.g = lightness + saturation * (pixel.g - lightness);  
                pixel.b = lightness + saturation * (pixel.b - lightness);  

                image.setPixel(i, j, pixel);  
            }  
        }
    }

    onMouseDown(event: MouseEvent): void {
        // this.colorRed(this.img);

        // TODO: Write threshold filter
        // this.threshold(this.img, 0.28);
        
        // TODO: Write grayscale filter
        this.grayscale(this.img);

        // TODO: Write channel filter
        this.channel(this.img, new gfx.Color(0.708, 0.752, 0.970, 1));

        // TODO: Write quantize filter
        this.quantize(this.img, 25);

        // TODO: Write saturation filter
        this.saturate(this.img, 4);
        
        // Challenge: Modify the pixels where your mouse is:
        // let point = this.renderer.getNormalizedDeviceCoordinates(event.screenX, event.screenY);
        // console.log(point);

        // Challenge: Draw on the screen with your mouse
        // Hint: use onMouseDown(), onMouseUp(), onMouseMove()
    }

    onKeyDown(event: KeyboardEvent): void {
        this.img?.reset();
    }

}
