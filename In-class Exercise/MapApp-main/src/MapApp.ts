/** CSci-4611 Example Code
 * Copyright 2023+ Regents of the University of Minnesota
 * Please do not distribute beyond the CSci-4611 course
 */

import * as gfx from 'gophergfx'
import { Image } from './Image';


export class MapApp extends gfx.GfxApp
{   
    private map: Image;
    private time: number = 0;
    private points = [];
    private lastPosition: gfx.Vector2 | null = null;
    private totalDistance: number = 0;  
    private firstPosition: gfx.Vector2 | null = null;
    private distanceTextRect: gfx.Mesh2 | null = null;

    constructor() {
        // initialize the base class gfx.GfxApp
        super();

        this.renderer.viewport = gfx.Viewport.CROP;
    }

    // --- Initialize the graphics scene ---
    createScene(): void {
        this.map = new Image("assets/umn.png");
        this.scene.add(this.map);
    }
    
    // --- Update is called once each frame by the main graphics loop ---
    update(deltaTime: number): void {
        this.time += deltaTime;
        this.map.update();
    }

    onMouseDown(event: MouseEvent): void {  
        // Get's the position of the mouse in normalized device coordinates  
        const mousePosition = this.getNormalizedDeviceCoordinates(event.x, event.y);  
        
        // TODO: Create a circle at the point and add it to the list of points  
        const circle = gfx.Geometry2Factory.createCircle(0.01); // Create a small circle  
        circle.position.set(mousePosition.x, mousePosition.y);  
        circle.material.color.set(1, 0, 0); // Set the color to red  
        this.scene.add(circle);  

        if (!this.firstPosition) {  
            this.firstPosition = mousePosition.clone(); // 保存第一个点的位置  
        }  

        // TODO: If there are more than one points, draw a line between them  
        if (this.lastPosition) {  
            // 绘制从上一个点到当前点的线  
            const line = gfx.Geometry2Factory.createLine(this.lastPosition, mousePosition);  
            line.color = gfx.Color.RED; // 设置线条颜色为绿色  
            this.scene.add(line);  

            // 计算两点之间的距离  
            const distance = this.firstPosition.distanceTo(mousePosition);

            // 如果已经有一个文字矩形，隐藏它  
            if (this.distanceTextRect) {  
                this.distanceTextRect.visible = false; // 隐藏旧的文字矩形  
            }  
            
            // 显示总距离（可以累加距离或仅显示当前距离）  
            this.distanceTextRect = gfx.Geometry2Factory.createRect(0.4, 0.1); // 创建一个宽0.4、高0.1的矩形  
            this.distanceTextRect.position.set(-0.72, 0.42); // 将矩形放置在屏幕左上角  
            this.distanceTextRect.material.color = gfx.Color.WHITE; // 设置背景颜色为白色  

            const distanceText = new gfx.Text(  
                `Distance: ${distance.toFixed(2)}`, // 显示总距离  
                256, // 纹理宽度  
                64, // 纹理高度  
                '25px Helvetica', // 字体大小和字体  
                'blue' // 字体颜色  
            );  

            // 将文字纹理应用到矩形材质上  
            this.distanceTextRect.material.texture = distanceText;  

            // 将矩形添加到场景中  
            this.scene.add(this.distanceTextRect);   

            
        }  

        // TODO: Calculate the total distance traveled by finding the magnitude of the vectors  
        //       between points.  (Draw the text for the distance)  
        
        // Challenge Task: Draw a normalized direction vector at each point  

        this.lastPosition = mousePosition.clone();  
    }  


    
}
