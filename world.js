
import * as THREE from "three";

export function createWorld(container, destinations, onShopClick) {
    // =========================================
    // STORYBOOK WORLD
    // =========================================

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xb9d9ef);
    scene.fog = new THREE.Fog(0xb9d9ef, 38, 90);

    const camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        200
    );

    camera.position.set(17, 17, 23);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
        antialias: true
    });

    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // =========================================
    // LIGHTING
    // =========================================

    scene.add(
        new THREE.HemisphereLight(0xfff4df, 0x829b87, 2.2)
    );

    const sunlight = new THREE.DirectionalLight(0xffe4bb, 3);
    sunlight.position.set(-15, 25, 15);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(2048, 2048);
    scene.add(sunlight);

    // =========================================
    // MATERIAL AND OBJECT HELPERS
    // =========================================

    function material(color, roughness = 0.85) {
        return new THREE.MeshStandardMaterial({
            color,
            roughness
        });
    }

    function addMesh(
        parent,
        geometry,
        mat,
        x = 0,
        y = 0,
        z = 0
    ) {
        const mesh = new THREE.Mesh(geometry, mat);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    }

    function box(parent, w, h, d, color, x, y, z) {
        return addMesh(
            parent,
            new THREE.BoxGeometry(w, h, d),
            material(color),
            x, y, z
        );
    }

    function sphere(parent, radius, color, x, y, z) {
        return addMesh(
            parent,
            new THREE.SphereGeometry(radius, 24, 20),
            material(color),
            x, y, z
        );
    }

    function cylinder(parent, rt, rb, h, color, x, y, z, segments = 24) {
        return addMesh(
            parent,
            new THREE.CylinderGeometry(rt, rb, h, segments),
            material(color),
            x, y, z
        );
    }

    // =========================================
    // GROUND AND PATHS
    // =========================================

    const ground = addMesh(
        scene,
        new THREE.PlaneGeometry(100, 100),
        material(0xa9cc9d),
        0, -0.15, 0
    );

    ground.rotation.x = -Math.PI / 2;

    // Central plaza
    const plaza = addMesh(
        scene,
        new THREE.CircleGeometry(5.5, 64),
        material(0xf3dfc4),
        0, -0.08, 0
    );

    plaza.rotation.x = -Math.PI / 2;

    // Curved paths to the shops
    destinations.forEach(destination => {
        const [x, , z] = destination.position;

        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, -0.04, 0),
            new THREE.Vector3(x * 0.3, -0.04, z * 0.3),
            new THREE.Vector3(x * 0.7, -0.04, z * 0.7),
            new THREE.Vector3(x, -0.04, z)
        ]);

        const path = addMesh(
            scene,
            new THREE.TubeGeometry(curve, 40, 0.65, 8, false),
            material(0xf0d9b9),
            0, 0, 0
        );
    });

    // =========================================
    // ARCHITECTURAL DECORATIONS
    // =========================================

    function makeArch(parent, x, y, z, color) {
        const group = new THREE.Group();
        group.position.set(x, y, z);

        const archMaterial = material(color);

        addMesh(
            group,
            new THREE.BoxGeometry(0.16, 1.5, 0.16),
            archMaterial,
            -0.55, 0.75, 0
        );

        addMesh(
            group,
            new THREE.BoxGeometry(0.16, 1.5, 0.16),
            archMaterial,
            0.55, 0.75, 0
        );

        addMesh(
            group,
            new THREE.TorusGeometry(0.55, 0.08, 12, 32, Math.PI),
            archMaterial,
            0, 1.5, 0
        );

        parent.add(group);
        return group;
    }

    function makeDome(parent, x, y, z, radius, color) {
        const dome = addMesh(
            parent,
            new THREE.SphereGeometry(
                radius, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2
            ),
            material(color),
            x, y, z
        );

        return dome;
    }

    function makeWindow(parent, x, y, z, color = 0x91b9c9) {
        const windowGroup = new THREE.Group();
        windowGroup.position.set(x, y, z);

        box(windowGroup, 0.65, 0.85, 0.12, 0x795b46, 0, 0, 0);

        box(windowGroup, 0.48, 0.68, 0.05, color, 0, 0, 0.08);

        box(windowGroup, 0.055, 0.72, 0.04, 0xffe2ac, 0, 0, 0.12);
        box(windowGroup, 0.5, 0.055, 0.04, 0xffe2ac, 0, 0, 0.12);

        parent.add(windowGroup);
        return windowGroup;
    }

    function makeLabel(text, parent, x, y, z) {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 128;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#fff5df";
        ctx.beginPath();
        ctx.roundRect(5, 5, 502, 118, 28);
        ctx.fill();

        ctx.fillStyle = "#654b3d";
        ctx.font = "bold 39px Georgia";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, 256, 65);

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        const label = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: texture,
                transparent: true
            })
        );

        label.position.set(x, y, z);
        label.scale.set(3.8, 0.95, 1);
        parent.add(label);
    }

    // =========================================
    // ITALY - TUSCAN VILLA
    // =========================================

    function buildItaly(shop) {
        const terracotta = material(0xc87552);
        const cream = material(0xf0d6ad);

        box(shop, 3.3, 2.6, 2.7, 0xe8bd91, 0, 1.3, 0);

        // Roof
        const roof = addMesh(
            shop,
            new THREE.ConeGeometry(2.5, 1.3, 4),
            terracotta,
            0, 3.25, 0
        );
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.15, 1, 0.85);

        // Roof trim
        box(shop, 3.6, 0.15, 3, 0xa95e43, 0, 2.55, 0);

        // Arched-style doorway
        makeArch(shop, 0, 0.2, 1.38, 0xf8e4c8);

        box(shop, 0.75, 1.15, 0.12, 0x8d5943, 0, 0.75, 1.4);

        makeWindow(shop, -1, 1.55, 1.4, 0xa4c8d0);
        makeWindow(shop, 1, 1.55, 1.4, 0xa4c8d0);

        // Flower balcony
        box(shop, 2.5, 0.12, 0.3, 0x91684b, 0, 1.95, 1.55);

        [-0.85, -0.4, 0, 0.4, 0.85].forEach(x => {
            sphere(shop, 0.14, 0xe78b91, x, 2.2, 1.65);
        });

        // Chimney
        box(shop, 0.45, 1, 0.45, 0xb96a4f, 1.05, 3.25, -0.5);
        box(shop, 0.6, 0.15, 0.6, 0x8f5141, 1.05, 3.8, -0.5);

        makeLabel("Little Italy", shop, 0, 4.2, 0);
    }

    // =========================================
    // JAPAN - KYOTO MACHiya
    // =========================================

    function buildJapan(shop) {
        const wood = material(0x9c6845);
        const darkWood = material(0x593c31);

        box(shop, 3.1, 2.8, 2.5, 0xd7b48c, 0, 1.4, 0);

        // Wooden facade
        for (let i = -1; i <= 1; i++) {
            box(shop, 0.08, 2.5, 0.08, 0x795039, i * 0.65, 1.4, 1.3);
        }

        box(shop, 3.1, 0.1, 0.1, 0x795039, 0, 2.3, 1.35);

        // Layered Japanese roofs
        const roof1 = addMesh(
            shop,
            new THREE.ConeGeometry(2.65, 1.1, 4),
            darkWood,
            0, 3, 0
        );
        roof1.rotation.y = Math.PI / 4;
        roof1.scale.set(1.2, 1, 0.9);

        const roof2 = addMesh(
            shop,
            new THREE.ConeGeometry(2.1, 0.75, 4),
            wood,
            0, 3.85, 0
        );
        roof2.rotation.y = Math.PI / 4;
        roof2.scale.set(1.15, 1, 0.9);

        // Sliding doors
        box(shop, 1.2, 1.9, 0.1, 0x795039, 0, 0.95, 1.3);
        box(shop, 0.08, 1.85, 0.08, 0xf4d8b4, 0, 0.95, 1.4);

        // Lanterns
        [-1.25, 1.25].forEach(x => {
            box(shop, 0.38, 0.6, 0.38, 0xd95449, x, 1.85, 1.55);
            box(shop, 0.48, 0.08, 0.48, 0x49342d, x, 2.2, 1.55);
            box(shop, 0.48, 0.08, 0.48, 0x49342d, x, 1.5, 1.55);
        });

        makeLabel("Tokyo Treats", shop, 0, 4.75, 0);
    }

    // =========================================
    // FRANCE - PARIS PATISSERIE
    // =========================================

    function buildFrance(shop) {
        box(shop, 3.5, 3, 2.6, 0xf0d6c0, 0, 1.5, 0);

        // Mansard roof
        const roof = addMesh(
            shop,
            new THREE.CylinderGeometry(2.5, 2.1, 1.25, 4),
            material(0x53617b),
            0, 3.5, 0
        );

        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.1, 1, 0.8);

        // Upper roof detail
        box(shop, 3.7, 0.12, 2.8, 0xb7a18c, 0, 2.95, 0);

        // Tall Parisian windows
        [-1, 1].forEach(x => {
            box(shop, 0.7, 1.35, 0.1, 0x7e5845, x, 1.75, 1.34);
            box(shop, 0.55, 1.2, 0.05, 0xa8c8d5, x, 1.75, 1.42);
            box(shop, 0.06, 1.2, 0.05, 0xf5e6d1, x, 1.75, 1.46);
        });

        // Bakery entrance
        makeArch(shop, 0, 0.15, 1.35, 0xffecd6);

        box(shop, 0.85, 1.25, 0.1, 0x79503c, 0, 0.75, 1.4);

        // Striped awning
        const awning = new THREE.Group();

        for (let i = 0; i < 7; i++) {
            box(
                awning,
                0.38, 0.18, 0.8,
                i % 2 === 0 ? 0xf3a5a0 : 0xfff2dc,
                -1.15 + i * 0.38,
                0, 0
            );
        }

        awning.position.set(0, 2.45, 1.55);
        shop.add(awning);

        makeLabel("Paris Patisserie", shop, 0, 4.5, 0);
    }

    // =========================================
    // INDIA - RAJASTHANI HAVELI
    // =========================================

    function buildIndia(shop) {
        box(shop, 3.5, 2.9, 2.7, 0xd69a69, 0, 1.45, 0);

        // Decorative lower border
        box(shop, 3.6, 0.2, 2.8, 0x9f594a, 0, 0.15, 0);

        // Ornate facade arches
        makeArch(shop, -1, 0.4, 1.4, 0xf3c89d);
        makeArch(shop, 1, 0.4, 1.4, 0xf3c89d);

        // Central doorway
        box(shop, 0.8, 1.5, 0.12, 0x714a3c, 0, 0.75, 1.4);

        // Jharokha balconies
        [-1, 1].forEach(x => {
            box(shop, 1, 0.75, 0.25, 0xe9bd8d, x, 2.45, 1.45);
            box(shop, 1.1, 0.12, 0.3, 0x9e5746, x, 2.05, 1.5);

            for (let i = 0; i < 4; i++) {
                box(
                    shop, 0.07, 0.55, 0.08,
                    0x9e5746,
                    x - 0.38 + i * 0.25,
                    2.35, 1.62
                );
            }

            // Miniature dome
            makeDome(shop, x, 2.85, 1.45, 0.4, 0xe7bc8b);

            cylinder(
                shop, 0.025, 0.025, 0.4,
                0xb58a54, x, 3.25, 1.45
            );
        });

        // Main chhatri domes
        makeDome(shop, -1.25, 3, -0.2, 0.65, 0xc17b59);
        makeDome(shop, 1.25, 3, -0.2, 0.65, 0xc17b59);

        // Decorative central roof
        box(shop, 3.7, 0.16, 2.9, 0x9f594a, 0, 2.95, 0);

        makeLabel("Spice Paradise", shop, 0, 4.1, 0);
    }

    // =========================================
    // MEXICO - COLORFUL HACIENDA
    // =========================================

    function buildMexico(shop) {
        box(shop, 3.6, 2.8, 2.8, 0xf0b66e, 0, 1.4, 0);

        // Flat terracotta roof
        box(shop, 4, 0.25, 3.2, 0xb96949, 0, 2.85, 0);

        // Courtyard-style arches
        makeArch(shop, -1.05, 0.3, 1.45, 0xffe0b1);
        makeArch(shop, 1.05, 0.3, 1.45, 0xffe0b1);

        // Main doorway
        box(shop, 0.85, 1.5, 0.12, 0x754a37, 0, 0.75, 1.45);

        // Colourful windows
        makeWindow(shop, -1.15, 1.65, 1.45, 0x8bc8d5);
        makeWindow(shop, 1.15, 1.65, 1.45, 0x8bc8d5);

        // Decorative roof trim
        for (let i = -4; i <= 4; i++) {
            sphere(shop, 0.09, 0xf7d28a, i * 0.4, 2.72, 1.5);
        }

        // Papel picado banners
        const bannerColors = [
            0xf16d70, 0x71a9cb, 0xe8c75e, 0x8ebc83
        ];

        for (let i = 0; i < 4; i++) {
            box(
                shop, 0.38, 0.4, 0.05,
                bannerColors[i],
                -1.2 + i * 0.8,
                3.25, 1.5
            );
        }

        makeLabel("Fiesta Street", shop, 0, 4, 0);
    }

    // =========================================
    // CLOUD NINE - FANTASY SWEET CASTLE
    // =========================================

    function buildCloud(shop) {
        const pink = material(0xf3b7ce);
        const lavender = material(0xbba9e8);
        const blue = material(0x9bcde9);

        // Cloud-shaped foundation
        [-1, 0, 1].forEach(x => {
            sphere(shop, 1.1, 0xffeaf5, x, 0.5, 0);
        });

        // Central castle
        cylinder(shop, 1.3, 1.5, 2.5, 0xffd6e6, 0, 1.75, 0);

        // Pastel towers
        const towers = [
            [-1.2, 2.6, 0, pink],
            [1.2, 2.6, 0, lavender],
            [0, 3.1, -0.8, blue]
        ];

        towers.forEach(([x, y, z, mat]) => {
            cylinder(shop, 0.38, 0.48, 1.7, mat.color, x, y, z);

            const roof = addMesh(
                shop,
                new THREE.ConeGeometry(0.6, 0.9, 24),
                mat,
                x, y + 1.3, z
            );

            sphere(shop, 0.12, 0xffd77b, x, y + 1.8, z);
        });

        // Candy decorations
        const candyColors = [
            0xf18db4, 0x9bd5e8, 0xe9ca75
        ];

        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;

            sphere(
                shop,
                0.19,
                candyColors[i % candyColors.length],
                Math.cos(angle) * 1.9,
                1.4,
                Math.sin(angle) * 1.9
            );
        }

        makeLabel("Cloud Nine", shop, 0, 5.1, 0);
    }

    // =========================================
    // BUILD ALL SIX DESTINATIONS
    // =========================================

    const builders = [
        buildItaly,
        buildJapan,
        buildFrance,
        buildIndia,
        buildMexico,
        buildCloud
    ];

    const clickableShops = [];

    destinations.forEach((destination, index) => {
        const shop = new THREE.Group();
        const [x, , z] = destination.position;

        shop.position.set(x, 0, z);

        if (builders[index]) {
            builders[index](shop);
        }

        scene.add(shop);

        // Use a simple invisible hit area for reliable clicking.
        const hitArea = new THREE.Mesh(
            new THREE.BoxGeometry(4.8, 6.5, 4.5),
            new THREE.MeshBasicMaterial({
                transparent: true,
                opacity: 0,
                depthWrite: false
            })
        );

        hitArea.position.set(x, 2.6, z);
        hitArea.userData.destination = destination;
        hitArea.userData.shop = shop;

        scene.add(hitArea);
        clickableShops.push(hitArea);
    });

    // =========================================
    // FLOWERS AND TREES
    // =========================================

    const flowers = [];

    function createFlower(x, z) {
        const flower = new THREE.Group();
        flower.position.set(x, 0, z);

        cylinder(flower, 0.035, 0.05, 0.5, 0x558d50, 0, 0.25, 0);

        const colors = [0xff91a8, 0xffdf82, 0xffffff, 0xc5a3eb];
        const color = colors[Math.floor(Math.random() * colors.length)];

        for (let i = 0; i < 5; i++) {
            const angle = i * Math.PI * 2 / 5;

            sphere(
                flower, 0.12, color,
                Math.cos(angle) * 0.15,
                0.53,
                Math.sin(angle) * 0.15
            );
        }

        sphere(flower, 0.08, 0xffd65e, 0, 0.53, 0);

        scene.add(flower);
        flowers.push(flower);
    }

    for (let i = 0; i < 55; i++) {
        const x = (Math.random() - 0.5) * 45;
        const z = (Math.random() - 0.5) * 45;

        if (Math.abs(x) > 9 || Math.abs(z) > 9) {
            createFlower(x, z);
        }
    }

    const trees = [];

    function createTree(x, z) {
        const tree = new THREE.Group();
        tree.position.set(x, 0, z);

        cylinder(tree, 0.18, 0.25, 1.3, 0x916044, 0, 0.65, 0);

        sphere(tree, 0.9, 0x5d9b6b, 0, 1.6, 0);
        sphere(tree, 0.65, 0x7eae78, -0.5, 1.9, 0);
        sphere(tree, 0.65, 0x72a96f, 0.5, 1.9, 0);

        scene.add(tree);
        trees.push(tree);
    }

    for (let i = 0; i < 12; i++) {
        const x = (Math.random() - 0.5) * 42;
        const z = (Math.random() - 0.5) * 42;

        if (Math.abs(x) > 10 || Math.abs(z) > 10) {
            createTree(x, z);
        }
    }

    // =========================================
    // CLOUDS
    // =========================================

    const clouds = [];

    function createCloud(x, y, z) {
        const cloud = new THREE.Group();
        const white = material(0xffffff);

        [
            [-0.8, 0, 0, 0.7],
            [0, 0.25, 0, 0.9],
            [0.8, 0, 0, 0.65],
            [0, -0.2, 0.25, 0.7]
        ].forEach(([cx, cy, cz, size]) => {
            sphere(cloud, size, 0xffffff, cx, cy, cz);
        });

        cloud.position.set(x, y, z);
        scene.add(cloud);
        clouds.push(cloud);
    }

    createCloud(-15, 15, -12);
    createCloud(12, 17, -18);
    createCloud(18, 14, 12);
    createCloud(-18, 13, 15);

    // =========================================
    // CENTRAL FOUNTAIN
    // =========================================

    const fountain = new THREE.Group();

    cylinder(fountain, 1.7, 1.9, 0.45, 0xe5d6c5, 0, 0.25, 0);

    cylinder(fountain, 1.4, 1.4, 0.12, 0x83c9df, 0, 0.52, 0);

    cylinder(fountain, 0.18, 0.25, 1.2, 0xe7d0b7, 0, 1.1, 0);

    sphere(fountain, 0.23, 0x83c9df, 0, 1.8, 0);

    scene.add(fountain);

    // =========================================
    // LITTLE TRAVELLER
    // =========================================

    const player = new THREE.Group();

    const skin = material(0xffd0ad);
    const outfit = material(0x9b91d8);
    const hair = material(0x513b36);
    const trousers = material(0x6d769e);

    // Body
    const torso = sphere(player, 0.42, 0x9b91d8, 0, 0.85, 0);
    torso.scale.set(0.85, 1.1, 0.7);

    // Head
    sphere(player, 0.36, 0xffd0ad, 0, 1.55, 0);

    // Hair
    const hairCap = addMesh(
        player,
        new THREE.SphereGeometry(
            0.38, 24, 16, 0, Math.PI * 2, 0, Math.PI / 1.8
        ),
        hair, 0, 1.68, -0.04
    );

    // Eyes
    [-0.12, 0.12].forEach(x => {
        sphere(player, 0.035, 0x49332e, x, 1.56, 0.33);
    });

    // Smile
    const smile = addMesh(
        player,
        new THREE.TorusGeometry(0.07, 0.018, 8, 16, Math.PI),
        material(0x9a5a53),
        0, 1.42, 0.34
    );

    // Backpack
    sphere(player, 0.3, 0xe9a36d, 0, 0.9, -0.34);

    // Animated arms
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.38, 1.05, 0);

    addMesh(
        leftArm,
        new THREE.CapsuleGeometry(0.11, 0.38, 4, 8),
        outfit, 0, -0.2, 0
    );

    player.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.38, 1.05, 0);

    addMesh(
        rightArm,
        new THREE.CapsuleGeometry(0.11, 0.38, 4, 8),
        outfit, 0, -0.2, 0
    );

    player.add(rightArm);

    // Animated legs
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.16, 0.45, 0);

    addMesh(
        leftLeg,
        new THREE.CapsuleGeometry(0.12, 0.35, 4, 8),
        trousers, 0, -0.18, 0
    );

    player.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.16, 0.45, 0);

    addMesh(
        rightLeg,
        new THREE.CapsuleGeometry(0.12, 0.35, 4, 8),
        trousers, 0, -0.18, 0
    );

    player.add(rightLeg);

    player.position.set(0, 0, 7);
    scene.add(player);

    // =========================================
    // SHOP CLICKING
    // =========================================

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    renderer.domElement.addEventListener("click", event => {
        const rect = renderer.domElement.getBoundingClientRect();

        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);

        const hits = raycaster.intersectObjects(clickableShops);

        if (hits.length > 0) {
            onShopClick(hits[0].object.userData.destination);
        }
    });

    // =========================================
    // CAMERA CONTROLS
    // =========================================

    let dragging = false;
    let previousX = 0;

    renderer.domElement.addEventListener("pointerdown", event => {
        dragging = true;
        previousX = event.clientX;
        renderer.domElement.setPointerCapture(event.pointerId);
    });

    renderer.domElement.addEventListener("pointerup", () => {
        dragging = false;
    });

    renderer.domElement.addEventListener("pointercancel", () => {
        dragging = false;
    });

    renderer.domElement.addEventListener("pointermove", event => {
        if (!dragging) return;

        const movement = event.clientX - previousX;
        previousX = event.clientX;

        const offset = camera.position.clone();

        offset.applyAxisAngle(
            new THREE.Vector3(0, 1, 0),
            -movement * 0.004
        );

        camera.position.copy(offset);
        camera.lookAt(0, 0, 0);
    });

    // =========================================
    // ANIMATION
    // =========================================

    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const time = clock.getElapsedTime();

        // Character idle movement
        player.position.y = Math.sin(time * 2.5) * 0.06;
        player.rotation.y = Math.sin(time * 1.3) * 0.12;

        leftArm.rotation.z = Math.sin(time * 2) * 0.12;
        rightArm.rotation.z = -Math.sin(time * 2) * 0.12;

        leftLeg.rotation.x = Math.sin(time * 2) * 0.08;
        rightLeg.rotation.x = -Math.sin(time * 2) * 0.08;

        // Clouds drift
        clouds.forEach((cloud, index) => {
            cloud.position.x += index % 2 === 0 ? 0.003 : -0.003;
        });

        // Trees sway
        trees.forEach((tree, index) => {
            tree.rotation.z = Math.sin(time + index) * 0.025;
        });

        // Flowers gently sway
        flowers.forEach((flower, index) => {
            flower.rotation.z = Math.sin(time * 1.5 + index) * 0.08;
        });

        fountain.rotation.y = time * 0.15;

        renderer.render(scene, camera);
    }

    animate();

    // =========================================
    // RESPONSIVE RESIZE
    // =========================================

    window.addEventListener("resize", () => {
        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    });

    return {
        scene,
        camera,
        renderer,
        player
    };
}
