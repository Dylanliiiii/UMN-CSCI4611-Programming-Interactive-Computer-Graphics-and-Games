#version 300 es  

precision mediump float;  
precision mediump int; 
#define MAX_LIGHTS 8  

in vec3 positionModel;  
in vec3 normalModel;  

uniform mat4 modelMatrix;  
uniform mat4 viewMatrix;  
uniform mat4 projectionMatrix;  
uniform mat4 normalMatrix;  

uniform int numLights;  
uniform vec3 lightPositionsWorld[MAX_LIGHTS];  

out vec3 vNormal;  
out vec3 vSurfaceToLight[MAX_LIGHTS];  

void main(void)  
{  

    vec4 positionWorld = modelMatrix * vec4(positionModel, 1.0);  

    vNormal = normalize((normalMatrix * vec4(normalModel, 0.0)).xyz);  

    gl_Position = projectionMatrix * viewMatrix * positionWorld;  

    for (int i = 0; i < MAX_LIGHTS; i++) {  
        if(i >= numLights) break;  
        vec3 worldLightPos = lightPositionsWorld[i];  
        vSurfaceToLight[i] = normalize(worldLightPos - positionWorld.xyz);  
    }  
}  