#version 300 es

/* Assignment 5: Artistic Rendering
 * Original C++ implementation by UMN CSCI 4611 Instructors, 2012+
 * GopherGfx implementation by Evan Suma Rosenberg <suma@umn.edu>, 2022-2024
 * License: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * PUBLIC DISTRIBUTION OF SOURCE CODE OUTSIDE OF CSCI 4611 IS PROHIBITED
 */ 

// Normal mapping based on the approach described in
// https://learnopengl.com/Advanced-Lighting/Normal-Mapping

precision mediump int;
precision mediump float;

// constants used to indicate the type of each light
#define POINT_LIGHT 0
#define DIRECTIONAL_LIGHT 1

// max number of simultaneous lights handled by this shader
const int MAX_LIGHTS = 8;


// INPUT FROM UNIFORMS SET WITHIN THE MAIN APPLICATION

// properties of the lights in the scene
uniform int numLights;
uniform int lightTypes[MAX_LIGHTS];
uniform vec3 lightAmbientIntensities[MAX_LIGHTS];
uniform vec3 lightDiffuseIntensities[MAX_LIGHTS];
uniform vec3 lightSpecularIntensities[MAX_LIGHTS];

// material properties (coefficents of reflection)
uniform vec3 kAmbient;
uniform vec3 kDiffuse;
uniform vec3 kSpecular;
uniform float shininess;

// texture data
uniform int useTexture;
uniform sampler2D surfaceTexture;

// normal map data
uniform int useNormalMap;
uniform sampler2D normalMap;


// INPUT FROM THE VERTEX SHADER AFTER INTERPOLATION ACROSS TRIANGLES BY THE RASTERIZER

in vec4 interpColor;
in vec2 interpTexCoords;
in vec3 interpPositionTangent;
in vec3 eyePositionTangent;
in vec3 lightPositionsTangent[MAX_LIGHTS];


// OUTPUT
out vec4 fragColor;


void main() 
{
    // The normal in Tangent Space
    vec3 nTangent;

    if (useNormalMap == 0) {
        // If we have NOT loaded a normal map then we default to the surface
        // normal of the triangle.  In Tangent Space, this is (0, 0, 1). 
        // This essentially skips doing any normal mapping.  So, this case 
        // should produce the same result as a Phong shader.
        nTangent = vec3(0, 0, 1);
    }
    else {
        // PART 2.3: Set the normal using data from the normal map texture

        nTangent = texture(normalMap, interpTexCoords).rgb;  
        nTangent = normalize(nTangent * 2.0 - 1.0);  

    }


    // Below this point, the code follows a typical Phong process of calculating
    // illumination with the important change that all the calculations are done
    // with points and vectors defined in Tangent Space to match the nTangent
    // vector defined above.  You can copy the main for loop and illumination
    // equations from your Phong shader and paste it below.  Just remember the
    // original code calculates lighting in World Space.  To switch to calculating
    // the lighting in Tangent Space, you need to use the Tangent Space versions
    // of all of the points and vectors used in the calculations.
    
    // PART 2.3: Calculating illumination in Tangent Space

    // replace this line with your illumination code
    // fragColor = vec4(0,0,0,1);

    vec3 colorSum = kAmbient * lightAmbientIntensities[0];  

    vec3 positionTangent = interpPositionTangent;  
    vec3 viewDirTangent = normalize(eyePositionTangent - interpPositionTangent);  

    for (int i = 0; i < numLights; i++)  
    {  
        vec3 lightDirTangent;  
        if (lightTypes[i] == POINT_LIGHT) {  
            lightDirTangent = normalize(lightPositionsTangent[i] - positionTangent);  
        } else {  
            lightDirTangent = normalize(lightPositionsTangent[i]);  
        }  

        float nDotL = max(dot(nTangent, lightDirTangent), 0.0);  
        vec3 diffuse = kDiffuse * lightDiffuseIntensities[i] * nDotL;  
        vec3 specular = vec3(0.0);  

        if (nDotL > 0.0) {  
            vec3 halfVec = normalize(lightDirTangent + viewDirTangent);  
            float nDotH = max(dot(nTangent, halfVec), 0.0);  
            float specValue = pow(nDotH, shininess);  
            specular = kSpecular * lightSpecularIntensities[i] * specValue;  
        }  

        colorSum += diffuse + specular;  
    }  

    vec4 baseColor = interpColor;  
    if (useTexture == 1) {  
        baseColor *= texture(surfaceTexture, interpTexCoords);  
    }  

    fragColor = vec4(colorSum, 1.0) * baseColor;  
    fragColor = clamp(fragColor, 0.0, 1.0);  


}
