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
 * This character should draw an Ant or some other interesting custom 3D character by
 * adding geometry to the bones of the character.  We will assume the character's
 * skeleton is a humanoid skeleton in the CMU MoCap database format.  So, you can
 * selectively add geometry to the bone by checking the name of the bone using an
 * "if" statement as demonstrated in the support code.
 */
export class AntCharacter extends AnimatedCharacter
{
    private blackMaterial: gfx.UnlitMaterial;
    private antMaterial: gfx.PhongMaterial;

    constructor() {
        super();

        this.blackMaterial = new gfx.UnlitMaterial();
        this.blackMaterial.setColor(gfx.Color.BLACK);

        this.antMaterial = new gfx.PhongMaterial();
        this.antMaterial.ambientColor.set(0.7, 0, 0);
        this.antMaterial.diffuseColor.set(0.7, 0, 0);
        this.antMaterial.specularColor.set(0.7, 0.7, 0.7);
        this.antMaterial.shininess = 50;
    }


    public override addGeometryToAnimatedBone(bone: AnimatedBone): void
    {
        // PART 5: Create a character!
        
        // For our ant character, we added special geometries for the following "bones":
        // - lowerback
        // - upperbackback
        // - thorax
        // - head
        // A full list of available bones (and their hierarchical relationships)
        // can be seen in the skeleton files, for example /public/assets/data/05.asf.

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
        const boneColor = gfx.Color.GREEN;  
        material.setColor(boneColor);  
        cylinder.material = material;

        if (bone.name == 'lowerback') { 
            const lowerBackGeometry = gfx.Geometry3Factory.createSphere(0.1, 2);  
            lowerBackGeometry.material = this.antMaterial;  
            lowerBackGeometry.scale = new gfx.Vector3(1.3, 3, 1.3); 
            lowerBackGeometry.position.set(0,-0.17,-0.1);
            const rotationQuaternion = gfx.Quaternion.makeRotationX(Math.PI / 6);
            lowerBackGeometry.rotation = rotationQuaternion;
            bone.add(lowerBackGeometry);
        }
        else if (bone.name == 'upperback') {
            const upperBackGeometry = gfx.Geometry3Factory.createSphere(0.1, 2);  
            upperBackGeometry.material = this.antMaterial;  
            bone.add(upperBackGeometry); 
        }
        else if (bone.name == 'thorax') {
            const upperBackGeometry = gfx.Geometry3Factory.createSphere(0.1, 2);  
            upperBackGeometry.material = this.antMaterial;  
            upperBackGeometry.position.set(0,0.007,0);
            bone.add(upperBackGeometry); 
        }
        else if (bone.name == 'head')  { 
            const headGeometry = gfx.Geometry3Factory.createSphere(0.1, 2);
            headGeometry.material = this.antMaterial;  
            headGeometry.scale = new gfx.Vector3(1, 2, 1);
            headGeometry.position.set(0, 0.01, 0.1);

            for (let i = 0; i < 2; i++) {   
                const antenna = gfx.Geometry3Factory.createCylinder(8, 0.01, 0.2);  
                antenna.material = this.blackMaterial;  

                const translationVector = new gfx.Vector3(  
                    i === 0 ? -0.1 : 0.1,  
                    0.15,                   
                    0                        
                );  

                const translationMatrix = gfx.Matrix4.makeTranslation(translationVector);  
                const rotationMatrix = gfx.Matrix4.makeRotationZ((i === 0 ? 1 : -1) * Math.PI / 4);  
                const scaleMatrix = gfx.Matrix4.makeScale(new gfx.Vector3(1.0, 1.0, 1.0));

                const inverseParentScale = new gfx.Vector3(  
                    1.0 / headGeometry.scale.x,  
                    1.0 / headGeometry.scale.y,  
                    1.0 / headGeometry.scale.z  
                );  

                scaleMatrix.multiply(gfx.Matrix4.makeScale(inverseParentScale));  

                const antennaTransform = new gfx.Matrix4();  
                antennaTransform.copy(translationMatrix);  
                antennaTransform.multiply(rotationMatrix); 
                antennaTransform.multiply(scaleMatrix); 

                const [position, rotation, scale] = antennaTransform.decompose(false);  

                antenna.position.copy(position);  
                antenna.rotation.copy(rotation);  
                antenna.scale.copy(scale);  

                headGeometry.add(antenna);  
            }  

            for (let i = 0; i < 2; i++) {  
                const eye = gfx.Geometry3Factory.createSphere(0.03, 2);
                eye.material = this.blackMaterial;  
                const translationVector = new gfx.Vector3(i === 0 ? -0.06 : 0.06, 0.05, 0.06);  
                const translationMatrix = gfx.Matrix4.makeTranslation(translationVector);  

                const scaleMatrix = new gfx.Matrix4();  
                // scaleMatrix.makeScale(new gfx.Vector3(1.0, 1.0, 1.0));  
            
                const inverseParentScale = new gfx.Vector3(1.0 / headGeometry.scale.x, 1.0 / headGeometry.scale.y, 1.0 / headGeometry.scale.z);  
             
                scaleMatrix.multiply(gfx.Matrix4.makeScale(inverseParentScale)); 
                const eyeTransform = new gfx.Matrix4();  
                eyeTransform.copy(translationMatrix);
                eyeTransform.multiply(scaleMatrix);  
              
                const [position, rotation, scale] = eyeTransform.decompose(false);  
                eye.position.copy(position);  
                eye.scale.copy(scale);  
                eye.rotation.copy(rotation);   
             
                headGeometry.add(eye);  
            } 
 
            const mouth = gfx.Geometry3Factory.createSphere(0.03, 2);
            mouth.material = this.blackMaterial; 

            const mouthTranslationVector = new gfx.Vector3(0, -0.05, 0.1);
            const translationMatrix = gfx.Matrix4.makeTranslation(mouthTranslationVector);  

            const rotationMatrix = gfx.Matrix4.makeRotationX(Math.PI / 12); 

            const scaleMatrix = gfx.Matrix4.makeScale(new gfx.Vector3(1.5, 0.5, 1));

            const inverseParentScale = new gfx.Vector3(  
                1.0 / headGeometry.scale.x,  
                1.0 / headGeometry.scale.y,  
                1.0 / headGeometry.scale.z  
            );  
            scaleMatrix.multiply(gfx.Matrix4.makeScale(inverseParentScale));

            const mouthTransform = new gfx.Matrix4();  
            mouthTransform.copy(translationMatrix); 
            mouthTransform.multiply(rotationMatrix); 
            mouthTransform.multiply(scaleMatrix); 

            const [position, rotation, scale] = mouthTransform.decompose(false);  

            mouth.position.copy(position);  
            mouth.rotation.copy(rotation);  
            mouth.scale.copy(scale);  
            headGeometry.add(mouth);
            const rotationQuaternion = gfx.Quaternion.makeRotationX(-Math.PI / 6);
            headGeometry.rotation = rotationQuaternion; 
            bone.add(headGeometry);

            
        }
    }
}
