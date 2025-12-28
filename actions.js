class BallManager{
  constructor(scene, geom){
    this.scene=scene;
    this.laughingTexture = new BABYLON.Texture("pics/Gesichter_a.png", this.scene, false, false);
    this.geom=geom;
    this.ballsVisible=[];
    const ballMaterial = new BABYLON.StandardMaterial("steelMat", scene);
    ballMaterial.diffuseTexture=this.laughingTexture;

    // Set properties for a metallic look
    ballMaterial.metallic = 0; // 1.0 is fully metallic
    ballMaterial.roughness = 0.9; // A low value (0.0 to 0.3) for polished, shiny steel
    ballMaterial.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    ballMaterial.diffuseTexture=this.laughingTexture;
    const erfolgBall = BABYLON.MeshBuilder.CreateSphere("myTestSphere", { diameter: 3*geom.size }, scene);
    erfolgBall.material=ballMaterial;
    erfolgBall.rotation.y=Math.PI*1.1;
    erfolgBall.rotation.z=0;//Math.PI/10;
    erfolgBall.rotation.x=-Math.PI/24;
    erfolgBall.position.y=geom.baseY+3*geom.size;
    erfolgBall.isVisible=false;
    erfolgBall.isPickable=false;
    this.erfolgBall=erfolgBall;
    //console.log(" laughingTexture = ", this.laughingTexture);
    this.ballChunk = BABYLON.MeshBuilder.CreateSphere("ballBase", { diameter: 0.6*geom.size }, scene);
    this.tubeX = geom.startPosx + 11.5*geom.size;
    this.tubeZ = geom.startPosz + 5.5*geom.size;
    this.prod = 0;
    // Create a PBR Material
    this.ballChunk.material=ballMaterial;
    this.ballChunk.isVisible=false;
    this.ballChunk.isPickable=false;
    const digitWidth = 0.15;
    const digitHeight = 0.25;
    this.initCylinder();
    this.createDigitMeshes(digitWidth, digitHeight);
    this.setNumber(0);
  }

  initDivision(state){
    this.prod = state.randomXY();
    this.setNumber(this.prod);
    state.setState(StateTypes.falling);
    this.createBalls(this.prod, state);
    this.erfolgBall.isVisible=false;
    return this.prod;
  }

  initMultiplication(scene, state){
    var prod = state.randomXY();
  }

  checkResult(scene, i, j, state){
    if(i*j == this.prod){
      this.erfolgBall.rotation.y=Math.PI*1.05;
      state.setErfolg();
    }
    else{
      this.erfolgBall.rotation.y=0;
      state.setFehler();
    }
    this.erfolgBall.isVisible=true;
  }

  ballMove(scene, i, j){
    const moveObject = (mesh, targetPosition) => {
      // 1. Create the Animation object
      const anim = new BABYLON.Animation(
        "moveAnim", 
        "position", 
        20, // Frames per second
        BABYLON.Animation.ANIMATIONTYPE_VECTOR3, 
        BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
      );

      // 2. Define Keyframes
      const keys = [
        { frame: 0, value: mesh.position.clone() },
        { frame: 30, value: targetPosition }
      ];
      anim.setKeys(keys);

      // 3. Add an Easing Function (The "Smooth" part)
      const easingFunction = new BABYLON.ExponentialEase();
      easingFunction.setEasingMode(BABYLON.EasingFunction.EASINGMODE_EASEINOUT);
      anim.setEasingFunction(easingFunction);

      // 4. Link and Play
      mesh.animations.push(anim);
      scene.beginAnimation(mesh, 0, 60, false);
    };
    for (var cnt=0; cnt<this.prod; cnt++){
      var ball = this.ballsVisible[this.prod-cnt-1];
      const posi =  9-cnt%i;
      const posj =  9-Math.floor(cnt/i);
      if(posj < 0){
        moveObject(ball, ball.metadata['pos']);
        continue;
      }
      var pos = this.geom.positions[posi][posj];

      // Apply directly to the body
      if(Object.hasOwn(ball, "physicsBody") && ball.physicsBody != null){
        ball.physicsBody.rotationQuaternion=null;
        ball.physicsBody.dispose();
      }
      ball.rotationQuaternion=null;

      ball.rotation.x=0;
      ball.rotation.y=Math.PI;
      ball.rotation.z=0;
      if(cnt >= i * j){
        ball.rotation.y=0;
      }

      moveObject(ball, new BABYLON.Vector3(pos[0], pos[1], pos[2]));
    }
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
    const digitMaterial = new BABYLON.StandardMaterial("digitMat", this.scene);
    digitMaterial.diffuseTexture = new BABYLON.Texture("digit_strip_300_50.png", this.scene);
    digitMaterial.specularColor = new BABYLON.Color3(1, 1, 1); // No shine
    digitMaterial.backFaceCulling = false; // Optional, so it's visible from both sides

    // Create the three planes
    const digitMesh1 = BABYLON.MeshBuilder.CreatePlane("digit1", { width: digitWidth, height: digitHeight }, this.scene);
    const digitMesh2 = BABYLON.MeshBuilder.CreatePlane("digit2", { width: digitWidth, height: digitHeight }, this.scene);
    const digitMesh3 = BABYLON.MeshBuilder.CreatePlane("digit3", { width: digitWidth, height: digitHeight }, this.scene);

    const digitBaseX = 0.65 + 2*digitWidth;
    const digitBaseY = 0.5+this.geom.baseY;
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
    dividButton.position.set(digitBaseX - digitWidth/2, this.geom.baseY+0.2, digitBaseZ); 

    // Apply the red material
    dividButton.material = redMat;
    //
    // Create the sphere mesh for the button
    const multButton = BABYLON.MeshBuilder.CreateSphere("multButton", { diameter: 0.15 , arc:0.5}, this.scene);
    multButton.rotation.x = -Math.PI;

    // Position it in your scene (adjust as needed)
    // For example, let's place it a bit in front of your digits, maybe on the floor or slightly raised.
    multButton.position.set(digitBaseX + digitWidth/2, this.geom.baseY+0.2, digitBaseZ); 

    // Apply the red material
    multButton.material = greenMat;
  }
  
  createBall(x, instance){
      const sphereAggregate = new BABYLON.PhysicsAggregate(instance, BABYLON.PhysicsShapeType.SPHERE, { mass:0.1, restitution: 0.05, linearDamping:0.99, angularDamping:0.99, friction:0.99 }, this.scene);
      //sphereAggregate.material.friction=0.99;
      sphereAggregate.material.restitution=0.01;
      sphereAggregate.material.angularDamping= 0.99;
      sphereAggregate.body.setLinearDamping(0.99);
      sphereAggregate.body.setAngularDamping(0.99);
      sphereAggregate.body.setLinearVelocity(new BABYLON.Vector3(0, -2, 0));
      setTimeout(checkFalling, 100, sphereAggregate);
  }

  createBalls(count, state){
    for (const ball of this.ballsVisible){
      ball.dispose();
    }
    this.ballsVisible = [];

    for(var x=0; x<count; x++){
      const instance = this.ballChunk.createInstance(`ballInstance${x}`);
      instance.position.y = 13*this.geom.size*0.9 + 0.5+this.geom.baseY ;
      instance.position.x = this.tubeX+this.geom.size/6 + (x%4) * this.geom.size/4 - this.geom.size/2;
      instance.position.z = this.tubeZ+this.geom.size/4 + (x%3) * this.geom.size/4 - this.geom.size*0.7;
      instance.isVisible=true;
      instance.isPickable=false;
      this.ballsVisible.push(instance);
      var theObj=this;
      setTimeout(function(){theObj.createBall(x, instance);},40*x);
    }
    setTimeout(function(){state.setState(StateTypes.division1);},50*count+500);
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
    const cyl = BABYLON.MeshBuilder.CreateCylinder("ballpark", {height:6*this.geom.size, tesselation: 5, diameterTop: 6*this.geom.size, diameterBottom:2.4*this.geom.size, cap:BABYLON.Mesh.NO_CAP}, this.scene);
    tube.material=glassMaterial;
    tube.position.y=this.geom.baseY + this.geom.size/10;
    tube.position.x=this.tubeX;
    tube.position.z=this.tubeZ;
    tube.rotation.z = Math.PI / 2;
    cyl.position.y = this.geom.baseY + 15*this.geom.size;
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

function checkFalling(agg){
  if(agg && agg.body && agg.body.getLinearVelocity().y < -0.05 && agg.transformNode.position.y > -0.1){
    setTimeout(checkFalling, 100, agg);
    return;
  }
  agg.rotationQuaternion=null;
  var theObj=this;
  setTimeout(function(){theObj.endFalling(agg);},400);
}

function endFalling(agg){
  var pos=agg.transformNode.position;
  agg.rotationQuaternion=null;
  //agg.rotation.x=0;
  //agg.rotation.y=0;
  //agg.rotation.z=0;
  agg.transformNode.metadata = {'pos': new BABYLON.Vector3(pos.x, pos.y, pos.z)};
  agg.dispose();
}
