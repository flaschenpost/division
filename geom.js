const createSinks = function(ground, size){
  const positions = ground.getVerticesData(BABYLON.VertexBuffer.PositionKind);
  const vertexCount = ground.getTotalVertices();
  const sinkPoints = [ { x: 0, z: 0 } ];

  const sinkRadius = 0.4*size; // Radius of the sink on the plane
  const sinkDepth = -0.3*size; // Depth of the sink (negative for a depression)

  // Iterate through all vertices
  for (let i = 0; i < vertexCount; i++) {
    // Positions are stored as [x1, y1, z1, x2, y2, z2, ...]
    const x = positions[i * 3];
    const y = positions[i * 3 + 1]; // y is initially 0
    const z = positions[i * 3 + 2];

    let newY = y; // Start with the current Y (which is 0)

    // Check distance to each sink center
    for (const sink of sinkPoints) {
      // Calculate the squared distance in the XZ plane
      const dx = x - sink.x;
      const dz = z - sink.z;
      const distanceSquared = dx * dx + dz * dz;

      // If the vertex is inside the sink radius (squared check for performance)
      if (distanceSquared < sinkRadius * sinkRadius) {
        const distance = Math.sqrt(distanceSquared);

        // Normalize distance: 0 at center, 1 at edge
        const normalizedDistance = distance / (sinkRadius*0.8);

        // Use a smooth, spherical-like function for the sink profile
        // e.g., an inverted paraboloid or cosine curve
        //const depthFactor = Math.cos(normalizedDistance * Math.PI) * 0.5 + 0.5;

        // Apply the depth, making sure to choose the deepest sink effect
        const calculatedSinkY = sinkDepth * (1-normalizedDistance *normalizedDistance);

        // Since we're sinking *down* (negative Y), taking the minimum Y value is correct.
        newY = Math.min(newY, calculatedSinkY);
      }
    }

    // Update the vertex's Y position
    positions[i * 3 + 1] = newY; 
  }

  // Update the mesh geometry with the new positions
  ground.updateVerticesData(BABYLON.VertexBuffer.PositionKind, positions);
  ground.createNormals(); // Recalculate normals for proper lighting/shading
}

function makeCurve(range, nbSteps){
  const path = [];
  path.push(new BABYLON.Vector3(0.1,0,0));
  path.push(new BABYLON.Vector3(0.2,0,0));
  path.push(new BABYLON.Vector3(0.4,0,0));
  path.push(new BABYLON.Vector3(1.9,0,0));
  return path;
  /*
        const stepSize = range / nbSteps;
        for (let i = -range / 2; i < range / 2; i += stepSize ) {
        let t = i  / Math.PI * 2;
            let x =   Math.sin(t) + i;
            path.push(new BABYLON.Vector3(x, 0, 0 ))
        }*/
  return path;
};

class GeomManager{
  constructor(scene, boxwid, baseY, size, subdivisions, repetitionCount, startPosx, startPosz){
    this.scene=scene;
    this.positions=[];
    this.boxwid=boxwid;
    this.baseY=baseY;
    this.size=size;
    this.subdivisions = subdivisions;
    this.repetitionCount=repetitionCount;
    this.startPosx=startPosx;
    this.startPosz=startPosz;
  }

  setColors(i,j){
    // Create thin instance buffer for 100 instances (10x10 grid)
    const instanceCount = this.repetitionCount*this.repetitionCount;
    const colorData = new Float32Array(4 * instanceCount); // RGBA per instance
    var index=0;

    var posy = 0.1+this.baseY;
    for (let x = 0; x < this.repetitionCount; x++) {
      for (let z = 0; z < this.repetitionCount; z++) {
        const f = 1 - 0.4*((x+z)%2);
        const add = (x < i || z < j) ? -0.5 : +0.3;
        colorData[index*4 + 0] = f+add;
        colorData[index*4 + 1] = f+add;
        colorData[index*4 + 2] = f+add;
        colorData[index*4 + 3] = 1;
        index++;
      }
    }
    this.baseChunk.thinInstanceSetBuffer("color", colorData, 4);
  }

  setWalls(){
    const sandTexture = new BABYLON.Texture("Texturelabs_Paper_302S_klein.jpg", this.scene);
    // 2. Create Brocade Texture
    //const brocadeTexture = new BrocadeTexture("brocadeTex", 512, this.scene);
    const brocadeTexture = new BABYLON.GrassProceduralTexture("texture", 28, this.scene);
    const redColor = new BABYLON.Color3.FromHexString("#7F001D"); // Deep Red/Crimson
    const goldColor = new BABYLON.Color3.FromHexString("#D4AF37"); // Gold
    brocadeTexture.grassColors=[redColor, goldColor, new BABYLON.Color3.FromHexString("#5F201D")];
    brocadeTexture.groundColor=new BABYLON.Color3.FromHexString("#00FF1D");
    //brocadeTexture.refreshRate = BABYLON.Texture.REFRESHRATE_RENDER; // Update every frame



    // 3. Create PBR Material
    const sandMaterial = new BABYLON.PBRMaterial("sandMat", this.scene);
    sandMaterial.albedoTexture = sandTexture;

    //sandMaterial.metallic = 0.5;
    sandMaterial.roughness = 0.5;
    //sandMaterial.useRoughnessFromMetallicTextureGreen = true;
    //sandMaterial.useMetallicFromMetallicTextureBlue = true;

    const brocadeMaterial = new BABYLON.PBRMaterial("brocadeMat", this.scene);
    brocadeMaterial.albedoTexture = brocadeTexture;
    //brocadeMaterial.diffuseColor=redColor;
    //brocadeMaterial.emissiveColor=goldColor;


    // Set metallic/roughness to average values. The light reflections from the environment 
    // and the directional light should now clearly show the metallic sheen.
    brocadeMaterial.metallic = 0.5;
    brocadeMaterial.roughness = 0.7;
    brocadeMaterial.useRoughnessFromMetallicTextureGreen = true;
    brocadeMaterial.useMetallicFromMetallicTextureRed = true;

    const brocadeDarkMaterial = new BABYLON.PBRMaterial("brocadeDarkMat", this.scene);
    //brocadeDarkMaterial.albedoTexture = brocadeTexture;

    // Set metallic/roughness to average values. The light reflections from the environment 
    // and the directional light should now clearly show the metallic sheen.
    brocadeDarkMaterial.albedoColor=new BABYLON.Color3.FromHexString("#7F001D"); // red
    //brocadeDarkMaterial.diffuseColor=new BABYLON.Color3.FromHexString("#7F001D"); // red
    //brocadeDarkMaterial.emissiveColor=new BABYLON.Color3.FromHexString("#9F203D"); // red
    brocadeDarkMaterial.metallic = 0.1;
    brocadeDarkMaterial.roughness = 0.2;
    brocadeDarkMaterial.useRoughnessFromMetallicTextureGreen = false;
    brocadeDarkMaterial.useMetallicFromMetallicTextureRed = false;

    //const center = BABYLON.MeshBuilder.CreateBox("center", {size:0.1}, this.scene); 
    const back = BABYLON.MeshBuilder.CreateBox("back", {width:this.boxwid, height:2, depth:0.01}, this.scene); 
    back.material=sandMaterial;
    back.position.z = -this.boxwid/2;
    back.position.y = 1+this.baseY;
    const leftwall = BABYLON.MeshBuilder.CreateBox("leftwall", {width:this.boxwid, height:2, depth:0.01}, this.scene); 
    leftwall.material=sandMaterial;
    leftwall.position.x = this.boxwid/2;
    leftwall.position.y = 1+this.baseY;
    leftwall.rotation.y=-Math.PI/2;
    const rightwall = BABYLON.MeshBuilder.CreateBox("rightwall", {width:this.boxwid, height:2, depth:0.01}, this.scene); 
    rightwall.material=sandMaterial;
    rightwall.position.x = -this.boxwid/2;
    rightwall.position.y = 1+this.baseY;
    rightwall.rotation.y=Math.PI/2;
    const bottomwall = BABYLON.MeshBuilder.CreateBox("bottomwall", {width:this.boxwid, height:this.boxwid, depth:0.01}, this.scene); 
    bottomwall.material=sandMaterial;
    //bottomwall.position.x = -boxwid/2;
    bottomwall.position.y = -0.01+this.baseY;
    bottomwall.rotation.x=Math.PI/2;
    bottomwall.isPickable=false;
    const frontwall = BABYLON.MeshBuilder.CreateBox("frontwall", {width:this.boxwid, height:0.1, depth:0.01}, this.scene); 
    frontwall.material=sandMaterial;
    frontwall.position.y = 0.05+this.baseY;
    frontwall.position.z = this.boxwid/2;

    this.baseChunk = BABYLON.MeshBuilder.CreateGround("sinkingGround", {
      width: this.size,
      height: this.size,
      subdivisions: this.subdivisions,
      updatable: true // Crucial for modifying vertices later
    }, this.scene);
    this.baseChunk.material = brocadeMaterial;
    createSinks(this.baseChunk,this.size);
    //baseChunk.isVisible=false;

    // Create thin instance buffer for 100 instances (10x10 grid)
    const instanceCount = this.repetitionCount*this.repetitionCount;
    const matricesData = new Float32Array(16 * instanceCount);
    var m = BABYLON.Matrix.Identity(); 
    var index=0;
    this.positions=[];

    var posy = 0.1+this.baseY;
    for (let x = 0; x < this.repetitionCount; x++) {
      this.positions[x] = [];
      var posx = this.startPosx + this.size*(x+0.5);
      for (let z = 0; z < this.repetitionCount; z++) {
        var posz = this.startPosz + this.size * z + (this.size / 2);
        m.m[12] = posx;
        m.m[13] = posy;
        m.m[14] = posz;
        this.positions[x].push([posx, posy, posz]);
        m.copyToArray(matricesData, index*16);
        index++;
      }
    }
    this.baseChunk.thinInstanceSetBuffer("matrix", matricesData, 16);
    this.setColors(0,0);
    this.baseChunk.isPickable = true; // Ensure the mesh can be picked
    this.baseChunk.thinInstanceEnablePicking = true;

    /*
  const flatChunk = BABYLON.MeshBuilder.CreateGround("flatGround", {
    width: this.size,
    height: this.size,
    subdivisions: 2
  }, this.scene);
  flatChunk.rotation.y = Math.PI / 2;
  flatChunk.material = brocadeMaterial;
  flatChunk.isVisible=false;
  flatChunk.position.y=0.1+this.baseY;
  */
  }
}
