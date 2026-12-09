import * as THREE from 'three';

//we need a scene, camera, & renderer
const scene = new THREE.Scene()
// const axesHelper = new THREE.AxesHelper(5);

// const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const verticalSpan = 15;
const aspect = window.innerWidth / window.innerHeight;

const camera = new THREE.OrthographicCamera(
    -(verticalSpan * aspect) / 2,
    (verticalSpan * aspect) / 2,
    5,
    -10,
    0.1,
    1000
);

const renderer = new THREE.WebGLRenderer();

//set renderer size
renderer.setSize(window.innerWidth, window.innerHeight);

//if adding animation, call rendered animation funtion
renderer.setAnimationLoop(animate);

//append the rendered to the document
document.body.appendChild(renderer.domElement);

//setting the geometry and aaterial
const geometryCube = new THREE.BoxGeometry(1, 0.3, 1);
const materialCube = new THREE.MeshBasicMaterial( { color: 0xFFD1DC });

//make cube using geometry and material
const cube = new THREE.Mesh(geometryCube, materialCube);

//add a wall
const geometryWall = new THREE.BoxGeometry(100, 0.1, 1);
const materialWall = new THREE.MeshBasicMaterial( { color: 0x000000 } );

const wall = new THREE.Mesh(geometryWall, materialWall);

//add a ball
const geometryBall = new THREE.SphereGeometry(0.15, 32, 16);
const materialBall = new THREE.MeshBasicMaterial( { color: 0xFFC000 } );

const ball = new THREE.Mesh(geometryBall, materialBall);

//add a court
const geometryCourt = new THREE.BoxGeometry(10, 12, 1);
const materialCourt = new THREE.MeshBasicMaterial( { color: 0xF2F0EF } );

const court = new THREE.Mesh(geometryCourt, materialCourt);

//add element to scene
scene.add(court);
scene.add(cube);
scene.add(wall);
scene.add(ball);
// scene.add(axesHelper);

cube.position.y = -5;
wall.position.y = 2;
court.position.y = -2.75;
court.position.z = -1;

//set camera position
camera.position.z = 1;

//render scene
renderer.render(scene, camera)

//create bounding boxes for testing collision
const cubeBox = new THREE.Box3;
const wallBox = new THREE.Box3;
const ballBox = new THREE.Box3;
const courtBox = new THREE.Box3;

const ballVelocity = new THREE.Vector3(0.02, 0.1, 0);

const courtCenter = new THREE.Vector3();
const cubeCenter = new THREE.Vector3();

//animate cube
function animate() {
    const previousPosition = cube.position.clone();
    const previousBallPosition = ball.position.clone();
    ball.position.add(ballVelocity);

    move();

    //set world axis aligned bounding boxes
    courtBox.setFromObject(court);
    cubeBox.setFromObject(cube);
    wallBox.setFromObject(wall);
    ballBox.setFromObject(ball);

    courtBox.getCenter(courtCenter);
    cubeBox.getCenter(cubeCenter);

    const offsetX = cubeCenter.x - courtCenter.x;

    const deadZone = 0.1;
    const maxOffset = courtBox.max.x - courtCenter.x - 0.5;
    const progress = THREE.MathUtils.clamp(
        (Math.abs(offsetX) - deadZone) / (maxOffset - deadZone),
        0,
        1
    );

    cube.rotation.z = Math.sign(offsetX) * progress * (Math.PI / 5);
    
    //check for intersection (inbuilt method)
    if (cubeBox.intersectsBox(wallBox)) {
        //ig it's setting the current position to a copy of the previous postion? but why do we need to copy?
        cube.position.copy(previousPosition);
    }

    //reverse the velocity in whatever direction
    if (ballBox.intersectsBox(wallBox)) {
    ball.position.copy(previousBallPosition);
    ballVelocity.y *= -1;
    }

    if (ballBox.intersectsBox(cubeBox)) {
        ball.position.copy(previousBallPosition);
        ballVelocity.set(0, 0.1, 0).applyQuaternion(cube.quaternion);
    }

    renderer.render(scene, camera);
}

//add event listener for keyUp and keyDown functions
document.addEventListener("keydown", keyDownHandler);
document.addEventListener("keyup", keyUpHandler);

let rightPressed = false;
let leftPressed = false;
let upPressed = false;
let downPressed = false;

function keyDownHandler(event) {
    if (event.code === "ArrowRight") {
        rightPressed = true;
    } else if (event.code === "ArrowLeft") {
        leftPressed = true;
    }
    if (event.code === "ArrowDown") {
        downPressed = true;
    } else if (event.code === "ArrowUp") {
        upPressed = true;
  }
}

function keyUpHandler(event) {
    if (event.code === "ArrowRight") {
        rightPressed = false;
    } else if (event.code === "ArrowLeft") {
        leftPressed = false;
    }
    if (event.code === "ArrowDown") {
        downPressed = false;
    } else if (event.code === "ArrowUp") {
        upPressed = false;
  }
}

function move() {
    if (rightPressed){
        cube.position.x += 0.1;
    }
    else if (leftPressed){
        cube.position.x -= 0.1;
    }
    if (downPressed){
        cube.position.y -= 0.1;
    }
    else if (upPressed){
        cube.position.y += 0.1;
    }
}

function intersect(a, b) {
    return (
        a.minX <= b.maxX &&
        a.maxX >= b.minX &&
        a.minY <= b.maxY &&
        a.maxY >= b.minY &&
        a.minZ <= b.maxZ &&
        a.maxZ >= b.minZ
    );
}