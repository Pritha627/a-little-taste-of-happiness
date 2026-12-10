

function heartAndFlowers() {
    const scene = document.createElement("div");
    scene.className = "magic-finale";

    scene.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 10005;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
        overflow: hidden;
        background: rgba(30, 17, 35, 0.15);
    `;

    if (!document.getElementById("magic-finale-styles")) {
        const style = document.createElement("style");
        style.id = "magic-finale-styles";

        style.textContent = `
            @keyframes heartBloom {
                0% {
                    transform: scale(0.1);
                    opacity: 0;
                }
                35% {
                    transform: scale(1.25);
                    opacity: 1;
                }
                55% {
                    transform: scale(1);
                }
                75% {
                    transform: scale(1.2);
                }
                100% {
                    transform: scale(1.8);
                    opacity: 0;
                }
            }

            @keyframes crystalFly {
                0% {
                    transform: translate(0, 0) scale(.2) rotate(0deg);
                    opacity: 0;
                }
                15% {
                    opacity: 1;
                    transform: translate(0, 0) scale(1.2);
                }
                100% {
                    transform: translate(var(--x), var(--y))
                               scale(.1) rotate(var(--rotation));
                    opacity: 0;
                }
            }

            @keyframes noteReveal {
                0% {
                    opacity: 0;
                    transform: translateY(25px) scale(.8);
                    filter: blur(8px);
                }
                100% {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                    filter: blur(0);
                }
            }

            .heart-core {
                position: absolute;
                font-size: clamp(130px, 25vw, 230px);
                color: #ff8eb5;
                text-shadow:
                    0 0 20px #ffb6d0,
                    0 0 50px #ff8fb8,
                    0 0 100px #ff69a4;
                animation: heartBloom 2s ease-in-out forwards;
            }

            .fairy-crystal {
                position: absolute;
                left: 50%;
                top: 50%;
                color: #fff5ff;
                text-shadow:
                    0 0 8px white,
                    0 0 18px #f7a9d0,
                    0 0 30px #d5b5ff;
                animation: crystalFly 1.8s ease-out forwards;
            }

            .final-note {
                text-align: center;
                opacity: 0;
                animation: noteReveal 1.5s ease forwards;
                animation-delay: .2s;
            }

            .final-note .note-heart {
                font-size: 65px;
                color: #ff9cbe;
                text-shadow: 0 0 25px #ff9cbe;
                margin-bottom: 15px;
            }

            .final-note h1 {
                font-family: 'Playfair Display', serif;
                font-size: clamp(30px, 6vw, 54px);
                font-style: italic;
                color: #fff0f5;
                text-shadow: 0 0 20px #ff9cbe;
                margin: 0;
            }

            .final-note p {
                color: #ffe0eb;
                font-family: Georgia, serif;
                font-size: 15px;
                font-style: italic;
                margin-top: 18px;
            }
        `;

        document.head.appendChild(style);
    }

    document.body.appendChild(scene);

    // ONE GIANT HEART
    const heart = document.createElement("div");
    heart.className = "heart-core";
    heart.textContent = "♥";
    scene.appendChild(heart);

    // HEART BURSTS INTO FAIRY CRYSTALS
    const crystals = ["✧", "✦", "❖", "⋆", "◇"];

    for (let i = 0; i < 65; i++) {
        const crystal = document.createElement("span");

        crystal.className = "fairy-crystal";
        crystal.textContent =
            crystals[Math.floor(Math.random() * crystals.length)];

        const angle = Math.random() * Math.PI * 2;
        const distance = 130 + Math.random() * 280;

        crystal.style.setProperty(
            "--x",
            `${Math.cos(angle) * distance}px`
        );

        crystal.style.setProperty(
            "--y",
            `${Math.sin(angle) * distance}px`
        );

        crystal.style.setProperty(
            "--rotation",
            `${Math.random() * 360}deg`
        );

        crystal.style.fontSize = `${13 + Math.random() * 20}px`;
        crystal.style.animationDelay = `${Math.random() * .25}s`;

        scene.appendChild(crystal);
    }

    // THE FINAL NOTE
    setTimeout(() => {
        heart.remove();

        scene.querySelectorAll(".fairy-crystal").forEach(crystal => {
            crystal.remove();
        });

        const note = document.createElement("div");
        note.className = "final-note";

        note.innerHTML = `
            <div class="note-heart">♡</div>
            <h1>Stay happy, Harshi !!</h1>
            <p>Sending a little happiness your way ✨</p>
        `;

        scene.appendChild(note);

    }, 1900);

    // CLEAN UP
    setTimeout(() => {
        scene.remove();
    }, 7500);
}


export function openLetter() {
    let overlay = document.getElementById("letter-overlay");

    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "letter-overlay";

        overlay.style.cssText = `
            position: fixed;
            inset: 0;
            background: rgba(20, 20, 35, 0.85);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            z-index: 9999;
        `;

        overlay.innerHTML = `
            <div class="letter-paper">
                <div style="font-size: 38px;">💌</div>
                <h1>A Little Note For You</h1>

                <p>Hey,</p>

                <p>
                    I made this little world hoping it would bring
                    a few smiles your way.
                </p>

                <p>
                    I want you to know that I'm proud of you.
                    Even on the days when things feel difficult,
                    you don't have to pretend everything is okay.
                </p>

                <p>
                    I'm here to listen, to laugh with you,
                    to share silly adventures, and to remind
                    you that you matter.
                </p>

                <p>
                    I hope life brings you countless little
                    moments of happiness. And whenever you need
                    a reminder that someone is rooting for you,
                    remember this little adventure.
                </p>

                <p>Take things one day at a time. ❤️</p>

                <h3>With lots of care,</h3>
                <p>Your friend ❤️</p>

                <button id="close-letter">
                    Back to Adventure 🌷
                </button>
            </div>
        `;

        document.body.appendChild(overlay);

        document.getElementById("close-letter").onclick = () => {
            overlay.remove();
            heartAndFlowers();
        };
    }
}
