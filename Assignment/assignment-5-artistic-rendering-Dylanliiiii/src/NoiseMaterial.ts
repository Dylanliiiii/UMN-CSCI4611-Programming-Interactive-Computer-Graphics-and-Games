import * as gfx from 'gophergfx'
// @ts-ignore
import noiseVertexShader from './shaders/noise.vert'
// @ts-ignore
import noiseFragmentShader from './shaders/noise.frag'

export class NoiseMaterial extends gfx.Material3 {

    public color: gfx.Color;
    public lightColors: gfx.Color[];
    public lightIntensity: number;
    public noiseCoef: number;
    public noiseMin: number;
    public noiseMax: number;
    public noiseScale: number;

    private colorUniform: WebGLUniformLocation | null;
    private lightColorsUniform: WebGLUniformLocation | null;
    private lightIntensityUniform: WebGLUniformLocation | null;
    private noiseCoefUniform: WebGLUniformLocation | null;
    private noiseMinUniform: WebGLUniformLocation | null;
    private noiseMaxUniform: WebGLUniformLocation | null;
    private noiseScaleUniform: WebGLUniformLocation | null;
    private numLightsUniform: WebGLUniformLocation | null;
    private lightPositionsWorldUniform: WebGLUniformLocation | null;

    private modelUniform: WebGLUniformLocation | null;
    private viewUniform: WebGLUniformLocation | null;
    private projectionUniform: WebGLUniformLocation | null;
    private normalUniform: WebGLUniformLocation | null;

    private positionAttribute: number;
    private normalAttribute: number;


    private static MAX_LIGHTS = 8;

    public static shader = new gfx.ShaderProgram(
        noiseVertexShader, noiseFragmentShader
    );

    constructor() {
        super();

        this.color = new gfx.Color(1, 0.4, 0.4);
        this.lightColors = [new gfx.Color(1, 1, 1), new gfx.Color(1, 1, 1)];
        this.lightIntensity = 1.0;
        this.noiseCoef = 2.0;
        this.noiseMin = 0.15;
        this.noiseMax = 0.9;
        this.noiseScale = 220.0;
        this.side = gfx.Side.FRONT;


        NoiseMaterial.shader.initialize(this.gl);

        this.colorUniform = NoiseMaterial.shader.getUniform(this.gl, 'baseColor');
        this.lightColorsUniform = NoiseMaterial.shader.getUniform(this.gl, 'lightColors');
        this.lightIntensityUniform = NoiseMaterial.shader.getUniform(this.gl, 'lightIntensity');
        this.noiseCoefUniform = NoiseMaterial.shader.getUniform(this.gl, 'noiseCoef');
        this.noiseMinUniform = NoiseMaterial.shader.getUniform(this.gl, 'noiseMin');
        this.noiseMaxUniform = NoiseMaterial.shader.getUniform(this.gl, 'noiseMax');
        this.noiseScaleUniform = NoiseMaterial.shader.getUniform(this.gl, 'noiseScale');
        this.numLightsUniform = NoiseMaterial.shader.getUniform(this.gl, 'numLights');
        this.lightPositionsWorldUniform = NoiseMaterial.shader.getUniform(this.gl, 'lightPositionsWorld');

        this.modelUniform = NoiseMaterial.shader.getUniform(this.gl, 'modelMatrix');
        this.viewUniform = NoiseMaterial.shader.getUniform(this.gl, 'viewMatrix');
        this.projectionUniform = NoiseMaterial.shader.getUniform(this.gl, 'projectionMatrix');
        this.normalUniform = NoiseMaterial.shader.getUniform(this.gl, 'normalMatrix');

        this.positionAttribute = NoiseMaterial.shader.getAttribute(this.gl, 'positionModel');
        this.normalAttribute = NoiseMaterial.shader.getAttribute(this.gl, 'normalModel');
    }

    draw(mesh: gfx.Mesh3, camera: gfx.Camera, lightManager: gfx.LightManager): void {
        if (!this.visible || mesh.triangleCount == 0)
            return;

        this.initialize();

        this.gl.useProgram(NoiseMaterial.shader.getProgram());

        const modelMatrix = mesh.localToWorldMatrix;
        const normalMatrix = modelMatrix.getInverse().getTranspose();
        this.gl.uniformMatrix4fv(this.modelUniform, false, modelMatrix.mat);
        this.gl.uniformMatrix4fv(this.viewUniform, false, camera.viewMatrix.mat);
        this.gl.uniformMatrix4fv(this.projectionUniform, false, camera.projectionMatrix.mat);
        this.gl.uniformMatrix4fv(this.normalUniform, false, normalMatrix.mat);


        this.gl.uniform3f(this.colorUniform, this.color.r, this.color.g, this.color.b);


        const nLights = Math.min(lightManager.getNumLights(), NoiseMaterial.MAX_LIGHTS);
        this.gl.uniform1i(this.numLightsUniform, nLights);

        const lightPositions = new Float32Array(NoiseMaterial.MAX_LIGHTS * 3);
        for (let i = 0; i < nLights; i++) {
            const pos = lightManager.lights[i].position;
            lightPositions[i*3] = pos.x;
            lightPositions[i*3+1] = pos.y;
            lightPositions[i*3+2] = pos.z;
        }
        this.gl.uniform3fv(this.lightPositionsWorldUniform, lightPositions);

        const lightColors = new Float32Array(NoiseMaterial.MAX_LIGHTS * 3);
        for(let i=0; i<nLights; i++) {
            const c = (this.lightColors[i] || new gfx.Color(1,1,1));
            lightColors[i*3] = c.r;
            lightColors[i*3+1] = c.g;
            lightColors[i*3+2] = c.b;
        }
        this.gl.uniform3fv(this.lightColorsUniform, lightColors);

        this.gl.uniform1f(this.lightIntensityUniform, this.lightIntensity);

        this.gl.uniform1f(this.noiseCoefUniform, this.noiseCoef);
        this.gl.uniform1f(this.noiseMinUniform, this.noiseMin);
        this.gl.uniform1f(this.noiseMaxUniform, this.noiseMax);
        this.gl.uniform1f(this.noiseScaleUniform, this.noiseScale);


        if (this.positionAttribute != -1) {
            this.gl.enableVertexAttribArray(this.positionAttribute);
            this.gl.bindBuffer(this.gl.ARRAY_BUFFER, mesh.positionBuffer);
            this.gl.vertexAttribPointer(this.positionAttribute, 3, this.gl.FLOAT, false, 0, 0);
        }

        if (this.normalAttribute != -1) {
            this.gl.enableVertexAttribArray(this.normalAttribute);
            this.gl.bindBuffer(this.gl.ARRAY_BUFFER, mesh.normalBuffer);
            this.gl.vertexAttribPointer(this.normalAttribute, 3, this.gl.FLOAT, false, 0, 0);
        }

        this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, mesh.indexBuffer);
        this.gl.drawElements(this.gl.TRIANGLES, mesh.triangleCount*3, this.gl.UNSIGNED_SHORT, 0);
    }

    setColor(color: gfx.Color): void {
        this.color.copy(color);
    }
    getColor(): gfx.Color {
        return this.color;
    }
}

