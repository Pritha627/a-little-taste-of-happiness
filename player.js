export function createPlayer(THREE, scene) {
    const player = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xffb6c1 })
    );

    body.position.y = 0.65;

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xffdfbd })
    );

    head.position.y = 1.35;

    player.add(body, head);
    player.position.set(0, 0, 0);

    scene.add(player);

    return player;
}