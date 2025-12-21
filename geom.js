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



function setWalls(scene, boxwid, baseY, size, subdivisions, repetitionCount, startPosx, startPosz){
  const sandTexture = new BABYLON.Texture("Texturelabs_Paper_302S_klein.jpg", scene);
  // 2. Create Brocade Texture
  //const brocadeTexture = new BrocadeTexture("brocadeTex", 512, scene);
  const brocadeTexture = new BABYLON.GrassProceduralTexture("texture", 28, scene);
  redColor = new BABYLON.Color3.FromHexString("#7F001D"); // Deep Red/Crimson
  goldColor = new BABYLON.Color3.FromHexString("#D4AF37"); // Gold
  brocadeTexture.grassColors=[redColor, goldColor, new BABYLON.Color3.FromHexString("#5F201D")];
  brocadeTexture.groundColor=new BABYLON.Color3.FromHexString("#00FF1D");
  //brocadeTexture.refreshRate = BABYLON.Texture.REFRESHRATE_RENDER; // Update every frame



  // 3. Create PBR Material
  const sandMaterial = new BABYLON.PBRMaterial("sandMat", scene);
  sandMaterial.albedoTexture = sandTexture;

  //sandMaterial.metallic = 0.5;
  sandMaterial.roughness = 0.5;
  //sandMaterial.useRoughnessFromMetallicTextureGreen = true;
  //sandMaterial.useMetallicFromMetallicTextureBlue = true;

  const brocadeMaterial = new BABYLON.PBRMaterial("brocadeMat", scene);
  brocadeMaterial.albedoTexture = brocadeTexture;
  //brocadeMaterial.diffuseColor=redColor;
  //brocadeMaterial.emissiveColor=goldColor;


  // Set metallic/roughness to average values. The light reflections from the environment 
  // and the directional light should now clearly show the metallic sheen.
  brocadeMaterial.metallic = 0.5;
  brocadeMaterial.roughness = 0.7;
  brocadeMaterial.useRoughnessFromMetallicTextureGreen = true;
  brocadeMaterial.useMetallicFromMetallicTextureRed = true;

  const brocadeDarkMaterial = new BABYLON.PBRMaterial("brocadeDarkMat", scene);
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

  //const center = BABYLON.MeshBuilder.CreateBox("center", {size:0.1}, scene); 
  const back = BABYLON.MeshBuilder.CreateBox("back", {width:boxwid, height:2, depth:0.01}, scene); 
  back.material=sandMaterial;
  back.position.z = -boxwid/2;
  back.position.y = 1+baseY;
  const leftwall = BABYLON.MeshBuilder.CreateBox("leftwall", {width:boxwid, height:2, depth:0.01}, scene); 
  leftwall.material=sandMaterial;
  leftwall.position.x = boxwid/2;
  leftwall.position.y = 1+baseY;
  leftwall.rotation.y=-Math.PI/2;
  const rightwall = BABYLON.MeshBuilder.CreateBox("rightwall", {width:boxwid, height:2, depth:0.01}, scene); 
  rightwall.material=sandMaterial;
  rightwall.position.x = -boxwid/2;
  rightwall.position.y = 1+baseY;
  rightwall.rotation.y=Math.PI/2;
  const bottomwall = BABYLON.MeshBuilder.CreateBox("bottomwall", {width:boxwid, height:boxwid, depth:0.01}, scene); 
  bottomwall.material=sandMaterial;
  //bottomwall.position.x = -boxwid/2;
  bottomwall.position.y = -0.01+baseY;
  bottomwall.rotation.x=Math.PI/2;
  const frontwall = BABYLON.MeshBuilder.CreateBox("frontwall", {width:boxwid, height:0.1, depth:0.01}, scene); 
  frontwall.material=sandMaterial;
  frontwall.position.y = 0.05+baseY;
  frontwall.position.z = boxwid/2;

  const baseChunk = BABYLON.MeshBuilder.CreateGround("sinkingGround", {
    width: size,
    height: size,
    subdivisions: subdivisions,
    updatable: true // Crucial for modifying vertices later
  }, scene);
  baseChunk.material = brocadeMaterial;
  baseChunk.position.y=0.04+baseY;
  createSinks(baseChunk, size);
  baseChunk.isVisible=false;
  baseChunk.isPickable = true; // Ensure the mesh can be picked

  const baseDarkChunk = BABYLON.MeshBuilder.CreateGround("sinkingDarkGround", {
    width: size,
    height: size,
    subdivisions: subdivisions,
    updatable: true // Crucial for modifying vertices later
  }, scene);
  baseDarkChunk.material = brocadeDarkMaterial;
  baseDarkChunk.position.y=0.04+baseY;
  createSinks(baseDarkChunk, size);
  baseDarkChunk.isVisible=false;
  baseDarkChunk.isPickable = true; // Ensure the mesh can be picked


  const flatChunk = BABYLON.MeshBuilder.CreateGround("flatGround", {
    width: size,
    height: size,
    subdivisions: 2,
    updatable: false // Crucial for modifying vertices later
  }, scene);
  flatChunk.rotation.y = Math.PI / 2;
  flatChunk.material = brocadeMaterial;
  flatChunk.isVisible=false;
  flatChunk.position.y=0.1+baseY;
  for (let x = 0; x < repetitionCount; x++) {
    for (let z = 0; z < repetitionCount; z++) {
      var instance;
      if((z+x) % 2 > 0){
        instance = baseChunk.createInstance(`chunkInstance_${x}_${z}`);
      }
      else{
        instance = baseDarkChunk.createInstance(`chunkInstance_${x}_${z}`);
      }

      // Calculate the world position for this chunk
      // The * (size/2) offset centers each chunk
      instance.position.x = startPosx + size * x + (size / 2);
      instance.position.z = startPosz + size * z + (size / 2);
      instance.metadata={col:9-x, row:9-z, posx:instance.position.x, posz: instance.position.z};
    }
  }
}
