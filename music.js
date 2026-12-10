let audioContext;
let musicInterval;
let playing = false;

const notes = [392, 440, 523, 659, 587, 523, 440, 392];

function playNote(frequency) {
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.07,
        audioContext.currentTime + 0.03
    );
    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + 0.3
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.3);
}

export function setupMusic(button) {
    button.addEventListener("click", async () => {
        if (!audioContext) {
            audioContext = new AudioContext();
        }

        if (audioContext.state === "suspended") {
            await audioContext.resume();
        }

        playing = !playing;

        if (playing) {
            let index = 0;

            playNote(notes[index]);

            musicInterval = setInterval(() => {
                index = (index + 1) % notes.length;
                playNote(notes[index]);
            }, 350);

            button.textContent = "♫ Music: ON";
        } else {
            clearInterval(musicInterval);
            button.textContent = "♫ Music: OFF";
        }
    });
}