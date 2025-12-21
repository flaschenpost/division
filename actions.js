class BallManager{
  constructor(scene, size, baseY, startPosx, startPosz){
    this.scene=scene;
    this.size=size;
    this.ballsVisible=[];
    this.ballChunk = BABYLON.MeshBuilder.CreateSphere("ballBase", { diameter: 0.6*size }, scene);
    this.baseY=baseY;
    this.startPosx=startPosx;
    this.startPosz=startPosz;
    this.tubeX = this.startPosx + 11.5*this.size;
    this.tubeZ = this.startPosz + 5.5*this.size;
    // Create a PBR Material
    const steelMaterial = new BABYLON.PBRMaterial("steelMat", scene);

    // Set properties for a metallic look
    steelMaterial.metallic = 1.0; // 1.0 is fully metallic
    steelMaterial.roughness = 0.2; // A low value (0.0 to 0.3) for polished, shiny steel
    this.ballChunk.material=steelMaterial;
    this.ballChunk.isVisible=false;
    const digitWidth = 0.15;
    const digitHeight = 0.25;
    console.log("call createDigitMeshes");
    this.initCylinder();
    this.createDigitMeshes(digitWidth, digitHeight);
    this.setNumber(0);
  }

  initDivision(state){
    var prod = state.randomXY();
    this.setNumber(prod);
    state.state=StateTypes.division1;
    console.log(state);
    this.createBalls(prod);
    return prod;
  }

  initMultiplication(scene, state){
    var prod = state.randomXY();
  }

  setBalls(scene, anz, ballChunk){
  }

  setNumber(numberToDisplay) {
    // 1. Convert the number to a three-digit string
    const numStr = numberToDisplay.toString().padStart(3, '0'); // e.g., 5 -> "005"

    for (var i=0; i<3; i++){
      // 2. Get the digits
      const digit = parseInt(numStr[i]);

      this.digitMeshes[i].setVerticesData(BABYLON.VertexBuffer.UVKind, this.getDigitUVs(digit));
    }

  }

  getDigitUVs(digitValue) {
    // Digit value 0-9 corresponds to the tile index 0-9
    const tileUVWidth = 0.1; // 30 / 300 = 0.1

    // U coordinates for the current digit tile
    const u_start = digitValue * tileUVWidth;
    const u_end = u_start + tileUVWidth;

    // V coordinates for the current digit tile (full height)
    const v_start = 0;
    const v_end = 1;

    // UV array format for a plane: [u0, v0, u1, v1, u2, v2, u3, v3]
    // Order: Bottom-Left, Bottom-Right, Top-Right, Top-Left (common for BABYLON planes)
    return [
      u_start, v_start, // Bottom-Left
      u_end, v_start,   // Bottom-Right
      u_end, v_end,     // Top-Right
      u_start, v_end    // Top-Left
    ];
  }

  createDigitMeshes(digitWidth, digitHeight){
    // Create a standard material to hold the texture
    console.log("scene = ", this.scene);
    const digitMaterial = new BABYLON.StandardMaterial("digitMat", this.scene);
    digitMaterial.diffuseTexture = new BABYLON.Texture("digit_strip_300_50.png", this.scene);
    digitMaterial.specularColor = new BABYLON.Color3(1, 1, 1); // No shine
    digitMaterial.backFaceCulling = false; // Optional, so it's visible from both sides

    // Create the three planes
    const digitMesh1 = BABYLON.MeshBuilder.CreatePlane("digit1", { width: digitWidth, height: digitHeight }, this.scene);
    const digitMesh2 = BABYLON.MeshBuilder.CreatePlane("digit2", { width: digitWidth, height: digitHeight }, this.scene);
    const digitMesh3 = BABYLON.MeshBuilder.CreatePlane("digit3", { width: digitWidth, height: digitHeight }, this.scene);

    console.log("baseY=",this.baseY," digitWidth=", digitWidth);
    const digitBaseX = 0.65 + 2*digitWidth;
    const digitBaseY = 0.5+this.baseY;
    const digitBaseZ = 0.28;
    const distFactor=1.05;
    // Position them on a wall (e.g., in the XZ plane facing +Y)
    digitMesh3.position.set(digitBaseX - distFactor*digitWidth, digitBaseY, digitBaseZ); // Left digit
    digitMesh2.position.set(digitBaseX, digitBaseY, digitBaseZ); // Middle digit
    digitMesh1.position.set(digitBaseX + distFactor*digitWidth, digitBaseY, digitBaseZ); // Middle digit

    digitMesh1.rotation.y=-Math.PI;
    digitMesh2.rotation.y=-Math.PI;
    digitMesh3.rotation.y=-Math.PI;
    // Apply the same material to all three meshes
    digitMesh1.material = digitMaterial;
    digitMesh2.material = digitMaterial;
    digitMesh3.material = digitMaterial;

    this.digitMeshes = [digitMesh1, digitMesh2, digitMesh3];

    // Create a red material for the button
    const redMat = new BABYLON.StandardMaterial("redButtonMat", this.scene);
    redMat.diffuseColor = new BABYLON.Color3(1, 0, 0); // Bright Red
    redMat.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2); // A little bit of shine
    redMat.emissiveColor = new BABYLON.Color3(0.5, 0, 0); // Makes it glow a bit, good for buttons
    const greenMat = new BABYLON.StandardMaterial("greenButtonMat", this.scene);
    greenMat.diffuseColor = new BABYLON.Color3(0, 1, 0); // Bright green
    greenMat.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2); // A little bit of shine
    greenMat.emissiveColor = new BABYLON.Color3(0.5, 0, 0); // Makes it glow a bit, good for buttons

    // Create the sphere mesh for the button
    const dividButton = BABYLON.MeshBuilder.CreateSphere("dividButton", { diameter: 0.15 , arc:0.5}, this.scene);
    dividButton.rotation.x = -Math.PI;

    // Position it in your scene (adjust as needed)
    // For example, let's place it a bit in front of your digits, maybe on the floor or slightly raised.
    dividButton.position.set(digitBaseX - digitWidth/2, this.baseY+0.2, digitBaseZ); 

    // Apply the red material
    dividButton.material = redMat;
    //
    // Create the sphere mesh for the button
    const multButton = BABYLON.MeshBuilder.CreateSphere("multButton", { diameter: 0.15 , arc:0.5}, this.scene);
    multButton.rotation.x = -Math.PI;

    // Position it in your scene (adjust as needed)
    // For example, let's place it a bit in front of your digits, maybe on the floor or slightly raised.
    multButton.position.set(digitBaseX + digitWidth/2, this.baseY+0.2, digitBaseZ); 

    // Apply the red material
    multButton.material = greenMat;
  }

  createBalls(count){
    for (const ball of this.ballsVisible){
      ball.dispose();
    }
    this.ballsVisible = [];

    for(var x=0; x<=count; x++){
      const instance = this.ballChunk.createInstance(`ballInstance${x}`);
      instance.position.y = x*this.size*0.9 + 0.5+this.baseY ;
      instance.position.x = this.tubeX+this.size/6 + (x%4) * this.size/4 - this.size/2;
      instance.position.z = this.tubeZ+this.size/4 + (x%3) * this.size/4 - this.size*0.7;
      instance.isVisible=true;
      this.ballsVisible.push(instance);
      const sphereAggregate = new BABYLON.PhysicsAggregate(instance, BABYLON.PhysicsShapeType.SPHERE, { mass:0.1, restitution: 0.05, linearDamping:0.99, angularDamping:0.99, friction:0.99 }, this.scene);
      //sphereAggregate.material.friction=0.99;
      sphereAggregate.material.restitution=0.01;
      sphereAggregate.material.angularDamping= 0.99;
      sphereAggregate.body.setLinearDamping(0.99);
      sphereAggregate.body.setAngularDamping(0.99);
      sphereAggregate.body.setLinearVelocity(new BABYLON.Vector3(0, -6, 0));
    }
  }

  initCylinder(){
    const glassMaterial = new BABYLON.PBRMaterial("glassMaterial", this.scene);

    // 2. Disable Metallic and Roughness for a clear, smooth glass surface
    glassMaterial.metallic = 0;
    glassMaterial.roughness = 0.9;
    glassMaterial.friction = 0.9;
    // 3. Set up Transparency (Alpha Blending)
    glassMaterial.albedoColor = new BABYLON.Color3(1.0, 1.0, 1.0); // Clear white color
    glassMaterial.alpha = 0.4; // Adjust for desired opacity

    var curve = makeCurve(40,400);
            
    const tube = BABYLON.MeshBuilder.CreateTube("ballpark", {path: curve, radius: 0.25, tessellation: 5, sideOrientation: BABYLON.Mesh.DOUBLESIDE, updatable:true, cap:BABYLON.Mesh.CAP_START}, this.scene);
    //const tube = BABYLON.MeshBuilder.CreateTube("ballpark", {path: curve, radius: 0.2, sideOrientation: BABYLON.Mesh.DOUBLESIDE, updatable:true, cap:BABYLON.Mesh.CAP_START}, this.scene);
    const cyl = BABYLON.MeshBuilder.CreateCylinder("ballpark", {height:6*this.size, tesselation: 5, diameterTop: 6*this.size, diameterBottom:2.4*this.size, cap:BABYLON.Mesh.NO_CAP}, this.scene);
    tube.material=glassMaterial;
    tube.position.y=this.baseY + this.size/10;
    tube.position.x=this.tubeX;
    tube.position.z=this.tubeZ;
    tube.rotation.z = Math.PI / 2;
    cyl.position.y = this.baseY + 15*this.size;
    cyl.position.x = this.tubeX;
    cyl.position.z = this.tubeZ;
    cyl.material=glassMaterial.clone("trichter");
    cyl.material.alpha=0.01;
    //tube.scaling.x=2;

    const cylAggregate = new BABYLON.PhysicsAggregate(cyl, BABYLON.PhysicsShapeType.MESH, { mass: 0}, this.scene);
    const groundAggregate = new BABYLON.PhysicsAggregate(tube, BABYLON.PhysicsShapeType.MESH, { mass: 0}, this.scene);
    groundAggregate.material.friction=1;
    groundAggregate.material.restitution=0.1;
    groundAggregate.material.angularDamping= 0.9;
    groundAggregate.body.setLinearDamping(0.9);
    groundAggregate.body.setAngularDamping(0.9);
  }

}
