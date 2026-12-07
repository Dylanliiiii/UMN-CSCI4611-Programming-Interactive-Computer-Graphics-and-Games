#version 300 es  

precision mediump float;  
precision mediump int; 

#define MAX_LIGHTS 8  



vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }  
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }  
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }  
float snoise2(vec2 v)  
{  
    const vec4 C = vec4(0.211324865405187,  
                        0.366025403784439, 
                       -0.577350269189626, 
                        0.024390243902439); 

    vec2 i  = floor(v + dot(v, C.yy) );  
    vec2 x0 = v -   i + dot(i, C.xx);  

    vec2 i1;  
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);  

    vec4 x12 = x0.xyxy + C.xxzz;  
    x12.xy -= i1;  


    vec3 p = permute(  
      permute(  
        i.y + vec3(0.0, i1.y, 1.0))  
      + i.x + vec3(0.0, i1.x, 1.0)  
    );  

    vec3 m = max(0.5 - vec3(  
      dot(x0, x0),  
      dot(x12.xy, x12.xy),  
      dot(x12.zw, x12.zw)  
    ), 0.0);  

    m = m*m ;  
    m = m*m ;  

    vec3 x = 2.0 * fract(p * C.www) - 1.0;  
    vec3 h = abs(x) - 0.5;  
    vec3 ox = floor(x + 0.5);  
    vec3 a0 = x - ox;  


    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0+h*h);  


    vec3 g;  
    g.x  = a0.x  * x0.x  + h.x  * x0.y;  
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;  
    return 130.0 * dot(m, g);  
}  


uniform vec3 lightColors[MAX_LIGHTS];  
uniform vec3 baseColor;        
uniform float lightIntensity;  
uniform float noiseCoef;  
uniform float noiseMin;  
uniform float noiseMax;  
uniform float noiseScale;  
uniform int numLights;  

in vec3 vNormal;  
in vec3 vSurfaceToLight[MAX_LIGHTS];  

out vec4 fragColor;  

vec3 light_reflection(vec3 surfaceToLight, vec3 lightColor, vec3 normal)  
{  
    vec3 ambient = lightColor;  
    vec3 diffuse = lightColor * max(dot(surfaceToLight, normal), 0.0);  
    return (ambient + diffuse);  
}  

void main(void)   
{  
    vec3 light_value = vec3(0);  

    for(int i = 0; i < numLights; i++) {  
        light_value += light_reflection(vSurfaceToLight[i], lightColors[i], vNormal);  
    }  
    light_value *= lightIntensity*0.9;  


    float scale = 50.0;
    vec2 uv = gl_FragCoord.xy * scale;  
    float n = snoise2(uv) * 0.5 + 0.5;  


    float brightThresh = 0.01;
    float shadowThresh = 0.22;
    float thresh = mix(brightThresh, shadowThresh, light_value.r);
    float dotValue = n > thresh ? 1.0 : 0.0;  

    vec3 dotColor = vec3(0.16f, 0.04f, 0.84f);  

    fragColor = vec4(dotColor, dotValue); 

}  