/* Assignment 4: So You Think Ants Can Dance
 * Concept and C++ implementaiton by Daniel Keefe and TAs, 2012+
 * GopherGfx implementation by Evan Suma Rosenberg <suma@umn.edu> 2022
 * Significant changes by Prof. Dan Keefe, 2023 
 * License: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * PUBLIC DISTRIBUTION OF SOURCE CODE OUTSIDE OF CSCI 4611 IS PROHIBITED
 */ 

import * as gfx from 'gophergfx'
import { AnimatedBone } from './AnimatedBone';
import { AnimatedCharacter } from './AnimatedCharacter'


/**
 * This character should draw each bone as a cylinder with radius 0.01.  Transformation matrices 
 * need to be used to scale, rotate, and translate the cylinder so that it starts at the origin
 * of bone space and extends in the bone's direction with a length equal to the bone's length.
 */
export class SkeletonCharacter extends AnimatedCharacter
{
    constructor() {
        super();
    }

    public override addGeometryToAnimatedBone(bone: AnimatedBone): void
    {
        // PART 4: Create a skeleton.
        
        // Use a cylinder mesh as a starting point, then apply the correct transformations
        // to the cylinder's localToParentMatrix so that it starts at the origin of bone space 
        // and extends in the bone's direction with a length equal to the bone's length. 
        
        if (bone.name === "root")  
            return;  
        
        const radius = 0.01;  
        const cylinder = gfx.Geometry3Factory.createCylinder(8, radius, bone.length);  
        
        bone.add(cylinder);  
         
        const boneDirection = gfx.Vector3.normalize(bone.direction);  
        const yAxis = new gfx.Vector3(0, 1, 0);  

        const transformMatrix = new gfx.Matrix4();  
        if (Math.abs(gfx.Vector3.dot(yAxis, boneDirection)) < 0.999) {  
            const rotationAxis = gfx.Vector3.cross(yAxis, boneDirection);  
            if (rotationAxis.length() > 0.001) {  
                rotationAxis.normalize();  
                const angle = Math.acos(Math.min(Math.max(gfx.Vector3.dot(yAxis, boneDirection), -1), 1));  
                const quaternion = new gfx.Quaternion();  
                quaternion.setAxisAngle(rotationAxis, angle);  
                transformMatrix.setRotation(quaternion);  
            }  
        }  

        const translationMatrix = gfx.Matrix4.makeIdentity();  
        translationMatrix.setTranslation(new gfx.Vector3(0, bone.length / 2, 0));  

        const finalMatrix = gfx.Matrix4.makeIdentity();  
        finalMatrix.copy(transformMatrix);  
        finalMatrix.multiply(translationMatrix);

        cylinder.setLocalToParentMatrix(finalMatrix, false);  

        const material = new gfx.GouraudMaterial();  
        const boneColor = new gfx.Color(0.8, 0.8, 0.8);  
        material.setColor(boneColor);  
        cylinder.material = material; 
        
    }
}
