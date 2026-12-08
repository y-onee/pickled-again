import * as THREE from 'three';

//we need a scene, camera, & renderer
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();

//set renderer size
renderer.setSize(window.innerWidth, window.innerHeight);

//if adding animation, call rendered animation funtion
renderer.setAnimationLoop(animate);

//append the rendered to the document
document.body.appendChild(renderer.domElement);

//setting the geometry and aaterial
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial( { color: 0xFFD1DC });

//make cube using geometry and material
const cube = new THREE.Mesh(geometry, material);

//add element to scene
scene.add(cube);

//set camera position
camera.position.z = 5;

//render scene
// renderer.render(scene, camera)

//animate cube
function animate() {
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;

    renderer.render(scene, camera);
}