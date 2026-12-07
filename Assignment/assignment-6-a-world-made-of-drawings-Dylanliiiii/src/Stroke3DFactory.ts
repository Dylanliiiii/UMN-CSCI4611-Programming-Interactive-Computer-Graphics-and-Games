/* Assignment 6: A World Made of Drawings
 * Concept and C++ implementation by Daniel Keefe, 2018+
 * GopherGfx implementation by Evan Suma Rosenberg <suma@umn.edu>, 2022-2024
 * Stroke3DFactory class by Prof. Dan Keefe, Fall 2023
 * License: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * PUBLIC DISTRIBUTION OF SOURCE CODE OUTSIDE OF CSCI 4611 IS PROHIBITED
 */ 

import * as gfx from 'gophergfx'
import { Stroke2D } from './Stroke2D';
import { Billboard } from './Billboard';


/** 
 * This class holds static functions to handle the cases where the user's Stroke2D should be turned into
 * a new geometry, like a Mesh3 that goes in the sky or a Billboard that is attached to the ground. 
 */
export class Stroke3DFactory
{

    /**
     * Creates and returns a new Mesh3 by projecting the Stroke2D drawn by the user onto a sky sphere
     * of the specified radius.
     * 
     * @param stroke2D The stroke drawn by the user. All the points and vertices of this stroke will
     * be defined in normalized device coordinates (-1,-1) to (1,1).
     * @param camera The camera used while drawing the stroke. This is used within the routine to
     * create pick rays that originate at the camera's position and pass through the vertices of the
     * stroke2D.
     * @param skyRadius The radius of the sky sphere the stroke is projected onto.
     * @returns A new Mesh3 that holds the projected version of the stroke and can be added to the scene.
     */
    public static createSkyStrokeMesh(stroke2D: Stroke2D, camera: gfx.Camera, skyRadius: number): gfx.Mesh3
    {
        // TODO: Part 1: Draw Sky Strokes

        // Hint #1: The Ray class in GopherGfx has an intersectsSphere() routine that you can use to
        // project the stroke2D onto a "sky sphere".

        // Hint #2: When creating a new Mesh3, you can setup it's material to be the same color as the stroke2D with:
        // newMesh.material = new gfx.UnlitMaterial();
        // newMesh.material.side = gfx.Side.DOUBLE;
        // newMesh.material.setColor(stroke2D.color);


        // replace this with your solution
        
        const skyStrokeMesh = new gfx.Mesh3();  
        
        skyStrokeMesh.material = new gfx.UnlitMaterial();  
        skyStrokeMesh.material.side = gfx.Side.DOUBLE;
        skyStrokeMesh.material.setColor(stroke2D.color);  

        const cameraPosition = new gfx.Vector3(0, 0, 0);  
        camera.localToWorldMatrix.transformPoint(cameraPosition);  

        const skySphere = new gfx.BoundingSphere();  
        skySphere.center.copy(cameraPosition);  
        skySphere.radius = skyRadius;  

        const vertices3D: gfx.Vector3[] = [];  
 
        for(let i=0; i < stroke2D.vertices.length; i++) {  
            const ndcVertex = stroke2D.vertices[i];  

            const ray = new gfx.Ray3();  
            const deviceCoords = new gfx.Vector2(ndcVertex.x, ndcVertex.y);  
            ray.setPickRay(deviceCoords, camera);  

            const intersection = ray.intersectsSphere(skySphere);  
            
            if(intersection) {  
                vertices3D.push(intersection);  
            } else {  
                const farPoint = new gfx.Vector3();  
                farPoint.copy(ray.origin);  
                
                const scaledDirection = ray.direction.clone();  
                scaledDirection.multiplyScalar(skyRadius);  
                farPoint.add(scaledDirection);  
                
                vertices3D.push(farPoint);  
            }  
        }  

        skyStrokeMesh.setVertices(vertices3D);  
        skyStrokeMesh.setIndices(stroke2D.indices);  
        
        return skyStrokeMesh;  
    }


    /** 
     * Creates and returns a new Billboard object by projecting the Stroke2D drawn by the user onto a 3D plane.
     * The plane is defined by a point within the plane (anchorPointWorld) and a normal, which points from the
     * billboard's anchor point to the camera but without any variation in Y since the billboards in Harold are
     * always vertical planes (i.e., with no tilt up or down). 
     * 
     * Note, the Billboard class is just a small wrapper around a Mesh3.  So, the majority of the functionality
     * in this routine relates to projecting the stroke2D onto a plane and creating a new Mesh3 to hold the
     * result.  This new Mesh3 is then wrapped in a new Billboard object.
     * 
     * @param stroke2D The stroke drawn by the user. All the points and vertices of this stroke will
     * be defined in normalized device coordinates (-1,-1) to (1,1).
     * @param camera The camera used while drawing the stroke. This is used within the routine to
     * create pick rays that originate at the camera's position and pass through the vertices of the
     * stroke2D.
     * @param anchorPointWorld The 3D point on the ground that the billboard should be attached to and
     * rotate around.
     * @returns A new Billboard object that can be added to the scene.
     */
    public static createBillboard(stroke2D: Stroke2D, camera: gfx.Camera, anchorPointWorld: gfx.Vector3): Billboard
    {
        // TODO: Part 2: Draw Billboards Attached to the Ground

        // Hint #1: To get the position of the camera in world coordinates, you can use the camera's localToWorld matrix
        // to transform the origin of camera space (0,0,0) to world space.

        // Hint #2: When creating a new Mesh3, you can setup it's material to be the same color as the stroke2D with:
        // newMesh.material = new gfx.UnlitMaterial();
        // newMesh.material.side = gfx.Side.DOUBLE;
        // newMesh.material.setColor(stroke2D.color);
        

        // replace this with your solution        
        const cameraPos = new gfx.Vector3(0, 0, 0);  
        camera.localToWorldMatrix.transformPoint(cameraPos);  

        const normalVec = new gfx.Vector3(cameraPos.x, cameraPos.y, cameraPos.z);  
        normalVec.subtract(anchorPointWorld);  
        normalVec.y = 0;  
        normalVec.normalize();  

        const billboardPlane = new gfx.Plane3();  
        billboardPlane.point.copy(anchorPointWorld);  
        billboardPlane.normal.copy(normalVec);  

        const vertices3D: gfx.Vector3[] = [];  
        for(let i=0; i<stroke2D.vertices.length; i++)  
        {  
            const ndc = stroke2D.vertices[i];  
            const ray = new gfx.Ray3();  
            ray.setPickRay(new gfx.Vector2(ndc.x, ndc.y), camera);  
            const intersection = ray.intersectsPlane(billboardPlane);  

            if(intersection)  
            {  
                vertices3D.push(new gfx.Vector3(intersection.x, intersection.y, intersection.z));  
            }  
            else  
            {  
                vertices3D.push(new gfx.Vector3(anchorPointWorld.x, anchorPointWorld.y, anchorPointWorld.z));  
            }  
        }  
        
        const mesh = new gfx.Mesh3();  
        mesh.material = new gfx.UnlitMaterial();  
        mesh.material.side = gfx.Side.DOUBLE;  
        mesh.material.setColor(stroke2D.color);  

        mesh.setVertices(vertices3D);  
        mesh.setIndices(stroke2D.indices);  

        
        return new Billboard(  
            new gfx.Vector3(anchorPointWorld.x, anchorPointWorld.y, anchorPointWorld.z),  
            new gfx.Vector3(normalVec.x, normalVec.y, normalVec.z),  
            mesh  
        );  
    }

}
