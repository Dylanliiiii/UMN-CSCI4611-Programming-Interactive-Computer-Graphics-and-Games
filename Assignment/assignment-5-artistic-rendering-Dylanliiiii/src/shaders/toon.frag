#version 300 es

/* Assignment 5: Artistic Rendering
 * Original C++ implementation by UMN CSCI 4611 Instructors, 2012+
 * GopherGfx implementation by Evan Suma Rosenberg <suma@umn.edu>, 2022-2024
 * License: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * PUBLIC DISTRIBUTION OF SOURCE CODE OUTSIDE OF CSCI 4611 IS PROHIBITED
 */ 

precision mediump float;

// constants used to indicate the type of each light
#define POINT_LIGHT 0
#define DIRECTIONAL_LIGHT 1

// max number of simultaneous lights handled by this shader
const int MAX_LIGHTS = 8;


// INPUT FROM UNIFORMS SET WITHIN THE MAIN APPLICATION

// position of the camera in world coordinates
uniform vec3 eyePositionWorld;

// properties of the lights in the scene
uniform int numLights;
uniform int lightTypes[MAX_LIGHTS];
uniform vec3 lightPositionsWorld[MAX_LIGHTS];
uniform vec3 lightAmbientIntensities[MAX_LIGHTS];
uniform vec3 lightDiffuseIntensities[MAX_LIGHTS];
uniform vec3 lightSpecularIntensities[MAX_LIGHTS];

// material properties (coefficents of reflection)
uniform vec3 kAmbient;
uniform vec3 kDiffuse;
uniform vec3 kSpecular;
uniform float shininess;

// regular surface texture data
uniform int useTexture;
uniform sampler2D surfaceTexture;

// toon lighting data (stored as textures)
uniform sampler2D diffuseRamp;
uniform sampler2D specularRamp;


// INPUT FROM THE VERTEX SHADER AFTER INTERPOLATION ACROSS TRIANGLES BY THE RASTERIZER
in vec3 interpPositionWorld;
in vec3 interpNormalWorld;
in vec4 interpColor;
in vec2 interpTexCoords;


// OUTPUT
out vec4 fragColor;


void main() {
    vec3 N = normalize(interpNormalWorld);  
    vec3 V = normalize(eyePositionWorld - interpPositionWorld);  

    vec3 finalColor = kAmbient * lightAmbientIntensities[0];  

    for (int i = 0; i < numLights; i++) {  
        vec3 L;  
        if (lightTypes[i] == POINT_LIGHT) {  
            L = normalize(lightPositionsWorld[i] - interpPositionWorld);  
        } else {  
            L = normalize(lightPositionsWorld[i]);  
        }  

        float nDotL = max(dot(N, L), 0.0);  

        vec3 toonDiffuse;  
        toonDiffuse = kDiffuse * lightDiffuseIntensities[i] * texture(diffuseRamp, vec2(nDotL, 0.5)).rgb;  

        vec3 toonSpecular = vec3(0.0);  
        if (nDotL > 0.0) {  
            vec3 H = normalize(L + V);  
            float nDotH = max(dot(N, H), 0.0);  
            float specVal = pow(nDotH, shininess);  
            toonSpecular = kSpecular * lightSpecularIntensities[i] * texture(specularRamp, vec2(specVal, 0.5)).rgb;  
        }  

        finalColor += toonDiffuse + toonSpecular;  
    }  
  
    vec4 baseColor = interpColor;  
    if (useTexture == 1) {  
        baseColor *= texture(surfaceTexture, interpTexCoords);  
    }  

    fragColor = vec4(finalColor, 1.0) * baseColor;  
    fragColor = clamp(fragColor, 0.0, 1.0);

    // fragColor = vec4(0,0,0,1);
}
