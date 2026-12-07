/* Assignment 3: Earthquake Visualization
 * Concept and C++ implementation by Daniel Keefe and TAs, 2012+
 * GopherGfx implementation by Evan Suma Rosenberg <suma@umn.edu> 2022
 * License: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * PUBLIC DISTRIBUTION OF SOURCE CODE OUTSIDE OF CSCI 4611 IS PROHIBITED
 */

import * as gfx from 'gophergfx'
import { EarthquakeMarker } from './EarthquakeMarker';
import { EarthquakeRecord } from './EarthquakeRecord';

export class Earth extends gfx.Node3
{
    private earthMesh: gfx.MorphMesh3;
    private tiltAxis = false;
    public globeMode: boolean;

    // Rotation variables for wizard functionality
    public naturalRotation: gfx.Quaternion;
    public mouseRotation: gfx.Quaternion;

    constructor()
    {
        // Call the superclass constructor
        super();

        this.earthMesh = new gfx.MorphMesh3();

        this.globeMode = false;

        // Default natural rotation is the earth's axial tilt
        this.naturalRotation = gfx.Quaternion.makeRotationZ(-23.4 * Math.PI / 180); 
        
        this.mouseRotation = new gfx.Quaternion();
    }

    public initialize(): void
    {
         // Initialize texture: you can change to a lower-res texture here if needed
        // Note that this won't display properly until you assign texture coordinates to the mesh
        this.earthMesh.material.texture = new gfx.Texture('./assets/earth-2k.png');

        // These parameters determine the appearance in the wireframe and vertex display modes
        this.earthMesh.material.ambientColor.set(0, 1, 1);
        this.earthMesh.material.pointSize = 10;
        
        // This disables mipmapping, which makes the texture appear sharper
        this.earthMesh.material.texture.setMinFilter(true, false);   

        // Add the mesh as a child of this node
        this.add(this.earthMesh);
    }


    // The flat map and sphere meshes should both have the same resolution.
    // The assignment handout uses n = number of columns, and m = number of rows.
    // In this routine, let's assume both values are the same:
    //   n = meshResolution
    //   m = meshResolution
    public createMesh(meshResolution: number): void
    {
        // Part 1: Creating the Flat Map Mesh
        // As part of your solution, please complete the convertLatLongToPlane() method
        // that comes later in this class, and use it here to help you calculate the
        // vertex positions for the flat map mesh. 
        const mapVertices: gfx.Vector3[] = [];
        const mapNormals: gfx.Vector3[] = [];
        const indices: number[] = [];
        const texCoords: number[] = [];
  
        for(let row = 0; row <= meshResolution; row++) {   
            const latitude = 90 - 180 * (row / meshResolution);
            for(let col = 0; col <= meshResolution; col++) {
                const longitude = -180 + 360 * (col / meshResolution);
                const planePos = this.convertLatLongToPlane(latitude, longitude);  
                mapVertices.push(planePos);  
                mapNormals.push(new gfx.Vector3(0, 0, 1));  
                texCoords.push(col / meshResolution, row / meshResolution);  
            }  
        }  
       
        for(let row = 0; row < meshResolution; row++) {  
            for(let col = 0; col < meshResolution; col++) {  
                const indices1 = row * (meshResolution + 1) + col;  
                const indices2 = indices1 + 1;  
                const indices3 = indices1 + (meshResolution + 1);  
                const indices4 = indices2 + (meshResolution + 1);  
                indices.push(indices1, indices3, indices4, indices1, indices4, indices2);  
            }  
        } 


        // This saves the data arrays to the earth mesh
        this.earthMesh.setVertices(mapVertices, true);
        this.earthMesh.setNormals(mapNormals, true);
        this.earthMesh.setIndices(indices);
        this.earthMesh.setTextureCoordinates(texCoords);


        // Part 3: Creating the Globe Mesh
        // As part of your solution, please complete the convertLatLongToSphere() method
        // that comes later in this class, and use it here to help you calculate the
        // vertex positions for the flat map mesh. 

        // If you fill in these arrays to store the globe mesh data, you can use
        // the code below to save them in the globe mesh.  Note, the indices and
        // texture coordinates will be the same for both meshes.  So, we do not
        // need to recompute those.
        const globeVertices: gfx.Vector3[] = [];
        const globeNormals: gfx.Vector3[] = [];

        for(let row = 0; row <= meshResolution; row++) {  
            const latitude = 90 - 180 * (row / meshResolution);  
            for(let col = 0; col <= meshResolution; col++) {  
                const longitude = -180 + 360 * (col / meshResolution);  
                const spherePos = this.convertLatLongToSphere(latitude, longitude);  
                globeVertices.push(spherePos);  
                const normal = new gfx.Vector3(spherePos.x, spherePos.y, spherePos.z);  
                normal.normalize();  
                globeNormals.push(normal);  
            }  
        }  

        // This saves the data arrays to the earth mesh
        this.earthMesh.setMorphTargetVertices(globeVertices, true);
        this.earthMesh.setMorphTargetNormals(globeNormals, true);

        // Recompute the wireframe after the mesh geometry is updated
        this.earthMesh.material.updateWireframeBuffer(this.earthMesh);
    }


    public update(deltaTime: number) : void
    {
        // Part 4: Morphing Between the Map and Globe
        // this.earthMesh is a GopherGfx MorphMesh object.  So, it already knows how to morph
        // between the two sets of vertices using lerp.  However, we need to set the current
        // state for the morph by setting the this.earthMesh.morphAlpha value.
        
        // this.earthMesh.morphAlpha should be set to 0 when in flat map mode and 1 when in 
        // globe mode.  However, to get a smooth morph, you will want to adjust the value
        // gradually based on the elapsed time.


        if (this.globeMode) {
            // globe mode is active
            this.earthMesh.morphAlpha = gfx.MathUtils.lerp(this.earthMesh.morphAlpha,1,2 * deltaTime);  
        } 
        else {
            // flat map mode is active
            this.rotation.setIdentity();
            this.earthMesh.morphAlpha = gfx.MathUtils.lerp(this.earthMesh.morphAlpha,0,2 * deltaTime); 
            this.tiltAxis = false;
        }

        if(this.globeMode){
            if(this.tiltAxis == false){
                this.rotation.multiply(this.naturalRotation);
                this.tiltAxis = true;
            }
            const rotationSpeed = 2*Math.PI/20;
            const rotation = gfx.Quaternion.makeRotationY(rotationSpeed*deltaTime);
            this.rotation.multiply(rotation);
            
        }


    }


    public createEarthquake(record: EarthquakeRecord)
    {
        // Part 5: Creating the Earthquake Markers
        // This shows how to create an earthquake and add it to the Earth, but you will still
        // need to set the quake's positions for the map and globe and set its color based on
        // the quake's magnitude.
        const duration = 12 * 30 * 24 * 60 * 60;  // approx number of milliseconds in 1 year
        const planePos = this.convertLatLongToPlane(record.latitude,record.longitude);
        const spherePos = this.convertLatLongToSphere(record.latitude,record.longitude);
        const earthquake = new EarthquakeMarker(planePos, spherePos, record, duration);
        const maxRadius = 0.8;
        const minRadius = 0.01;
        const radius = gfx.MathUtils.rescale(record.normalizedMagnitude,0,1,minRadius,maxRadius);
        earthquake.scale.set(radius,radius,radius);
        const redcolor = new gfx.Color(1,0,0);
        const yellowcolor = new gfx.Color(1,1,0);
        const color = gfx.Color.lerp(yellowcolor,redcolor,record.normalizedMagnitude);
        earthquake.material.setColor(color);
        
        
        this.add(earthquake);
    }


    public animateEarthquakes(currentTime : number)
    {
        // This code removes earthquake markers after their life has expired
        this.children.forEach((quake: gfx.Node3) => {
            if (quake instanceof EarthquakeMarker) {
                const playbackLife = (quake as EarthquakeMarker).getPlaybackLife(currentTime);

                if (playbackLife >= 1) {
                    // The earthquake has exceeded its lifespan and should be moved from the scene
                    quake.remove();
                }
                else {
                    // Part 6: Morphing the Earthquake Positions
                    const quakeMarker = quake as EarthquakeMarker;  
                    const alpha = this.earthMesh.morphAlpha;  
                    quakeMarker.position.lerp(quakeMarker.mapPosition, quakeMarker.globePosition, alpha);  
                }
            }
        });
    }


    // Fill in this method to convert from latitude and longitude (in degrees) to a point
    // in the flat map coordinate system.
    public convertLatLongToPlane(latitude: number, longitude: number): gfx.Vector3
    {
        const latRad = latitude / 180 * Math.PI;  
        const lonRad = longitude / 180 * Math.PI;  
        const x = lonRad;  
        const y = latRad;  

        return new gfx.Vector3(x, y, 0);  
    }


    // Fill in this method to convert from latitude and longitude (in degrees) to a point
    // in the globe coordinate system.
    public convertLatLongToSphere(latitude: number, longitude: number): gfx.Vector3
    {
        const latRad = latitude/180*Math.PI;
        const lonRad = longitude/180*Math.PI;
        const x = Math.cos(latRad)*Math.sin(lonRad);
        const y = Math.sin(latRad);
        const z = Math.cos(latRad)*Math.cos(lonRad);

        return new gfx.Vector3(x,y,z);
    }


    public changeDisplayMode(displayMode : string)
    {
        if (displayMode == 'Textured') {
            this.earthMesh.material.materialMode = gfx.MorphMaterialMode.SHADED;
        }
        else if (displayMode == 'Wireframe') {
            this.earthMesh.material.materialMode = gfx.MorphMaterialMode.WIREFRAME; 
        }
        else if (displayMode == 'Vertices') {
            this.earthMesh.material.materialMode = gfx.MorphMaterialMode.VERTICES;
        }
    }
}