document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const seedCountElement = document.getElementById('seed-count');
    const hintCountElement = document.getElementById('hint-count');
    const wateringCan = document.getElementById('watering-can');
    const terrarium = document.getElementById('terrarium');
    const plantContainer = document.getElementById('plant-container');
    const seedPacket = document.getElementById('seed-packet');
    const idiomTitleOnPacket = document.querySelector('.idiom-title-on-packet');
    const petalsContainer = document.getElementById('meaning-petals-container');
    const conservatoryShelf = document.getElementById('conservatory-shelf');
    const seedPouch = document.getElementById('seed-pouch');

    // --- Game Data ---
    const idioms = [
        {
            id: 'spill-the-beans',
            name: 'Spill the beans',
            meaning: 'To reveal a secret',
            distractors: ['To be clumsy', 'To plant a garden', 'To waste food'],
            color: '#9966CC', // Amethyst Purple
            literal_plant: {
                description: 'A vine with bean pods that split open, spilling glowing beans.'
            },
            figurative_plant: {
                description: 'A plant with large, mouth-like flowers that "speak" glowing particles.'
            }
        },
        {
            id: 'bite-the-bullet',
            name: 'Bite the bullet',
            meaning: 'To endure a difficult situation with courage',
            distractors: ['To eat something hard', 'To be angry', 'To go to the dentist'],
            color: '#0F52BA', // Sapphire Blue
            literal_plant: {
                description: 'A tough, metallic-looking cactus with bullet-shaped thorns.'
            },
            figurative_plant: {
                description: 'A plant that blooms with flowers shaped like medals of honor.'
            }
        },
        {
            id: 'break-a-leg',
            name: 'Break a leg',
            meaning: 'A way to wish a performer good luck',
            distractors: ['To injure yourself', 'To be clumsy on stage', 'To end a performance'],
            color: '#F8D568', // Firefly Yellow
            literal_plant: {
                description: 'A plant with a bent, fractured-looking stem.'
            },
            figurative_plant: {
                description: 'A plant that grows into the shape of a theatrical mask, glowing brightly.'
            }
        }
        // ... more idioms can be added here
    ];

    // --- Game State ---
    let currentIdiomIndex = -1;
    let seedsRemaining = idioms.length;
    let hintsRemaining = 3;
    let score = 0;
    let grownPlants = [];

    // --- Game Logic ---

    function init() {
        console.log("Initializing The Alchemist's Greenhouse");
        updateUI();
        seedPouch.addEventListener('click', startNewRound);
        wateringCan.addEventListener('click', useHint);
    }

    function startNewRound() {
        if (seedsRemaining <= 0) {
            alert(`The greenhouse is full! Your final score is ${score}.`);
            return;
        }

        // Reset from previous round
        petalsContainer.innerHTML = '';
        plantContainer.innerHTML = '';

        // Select a new idiom
        currentIdiomIndex++;
        if(currentIdiomIndex >= idioms.length) {
            alert(`The greenhouse is full! Your final score is ${score}.`);
            return;
        }

        seedsRemaining--;
        const currentIdiom = idioms[currentIdiomIndex];

        // Display the seed packet
        idiomTitleOnPacket.textContent = currentIdiom.name;
        seedPacket.classList.remove('hidden');
        seedPacket.onclick = () => plantSeed(currentIdiom);

        updateUI();
    }

    function plantSeed(idiom) {
        seedPacket.classList.add('hidden');
        console.log(`Planting: ${idiom.name}`);

        // More visual "sprout" animation
        plantContainer.innerHTML = ''; // Clear previous plant
        const plantDiv = document.createElement('div');
        plantDiv.className = `plant ${idiom.id}-literal`;
        plantDiv.style.setProperty('--plant-color', idiom.color);
        plantContainer.appendChild(plantDiv);

        displayMeaningPetals(idiom);
    }

    function displayMeaningPetals(idiom) {
        petalsContainer.innerHTML = ''; // Clear previous petals
        const options = shuffle([idiom.meaning, ...idiom.distractors]);

        const isMobile = window.innerWidth <= 768;

        options.forEach((option, index) => {
            const petal = document.createElement('div');
            petal.classList.add('petal');
            petal.textContent = option;
            petal.style.backgroundColor = `rgba(${hexToRgb(idiom.color)}, 0.5)`;
            petal.style.boxShadow = `0 0 15px ${idiom.color}`;
            petal.style.animation = `float 6s ease-in-out infinite`;
            petal.style.animationDelay = `${index * 0.2}s`;

            if (!isMobile) {
                // Position petals around the terrarium on desktop
                const angle = (index / options.length) * 2 * Math.PI;
                const radius = 220; // Increased radius to avoid overlap
                const x = radius * Math.cos(angle);
                const y = radius * Math.sin(angle);
                petal.style.transform = `translate(${x}px, ${y}px)`;
            }

            petal.addEventListener('click', () => checkAnswer(option, idiom, petal));
            petalsContainer.appendChild(petal);
        });
    }

    function checkAnswer(selectedMeaning, idiom, petalElement) {
        // Disable all petals immediately to prevent multiple clicks
        document.querySelectorAll('.petal').forEach(p => p.style.pointerEvents = 'none');

        if (selectedMeaning === idiom.meaning) {
            // Correct Answer
            console.log("Correct!");
            score += 100;
            petalElement.classList.add('correct');

            // Trigger "bloom" animation
            const plantDiv = plantContainer.querySelector('.plant');
            if (plantDiv) {
                plantDiv.className = `plant ${idiom.id}-figurative`; // Change class to trigger bloom CSS
            }

            setTimeout(() => {
                addToConservatory(idiom);
                startNewRound();
            }, 2500);

        } else {
            // Incorrect Answer
            console.log("Incorrect.");
            score -= 10;
            petalElement.classList.add('incorrect');
            const plantDiv = plantContainer.querySelector('.plant');
            if (plantDiv) {
                plantDiv.classList.add('wilt');
            }

            setTimeout(() => {
                petalElement.classList.remove('incorrect');
                if (plantDiv) {
                    plantDiv.classList.remove('wilt');
                }
                // Re-enable petals after incorrect choice
                document.querySelectorAll('.petal').forEach(p => p.style.pointerEvents = 'auto');
            }, 1500);
        }
        updateUI();
    }

    function addToConservatory(idiom) {
        const pot = document.createElement('div');
        pot.className = 'conservatory-pot';
        pot.title = idiom.name; // Hover text

        const plantInPot = document.createElement('div');
        // Add the same classes as the full-size figurative plant
        plantInPot.className = `plant-in-pot ${idiom.id}-figurative`;
        plantInPot.style.setProperty('--plant-color', idiom.color);

        pot.appendChild(plantInPot);
        conservatoryShelf.appendChild(pot);
    }

    function useHint() {
        if (hintsRemaining > 0) {
            hintsRemaining--;
            score -= 25; // Cost of using a hint
            alert("Hint used! One incorrect answer will be removed.");
            // Logic to remove one incorrect petal
            const petals = document.querySelectorAll('.petal');
            const currentIdiom = idioms[currentIdiomIndex];
            for (let petal of petals) {
                if (petal.textContent !== currentIdiom.meaning && !petal.classList.contains('incorrect')) {
                    petal.style.display = 'none';
                    break;
                }
            }
            updateUI();
        } else {
            alert("No hints remaining!");
        }
    }

    function updateUI() {
        seedCountElement.textContent = seedsRemaining;
        hintCountElement.textContent = hintsRemaining;
    }

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : null;
    }

    // --- Start the game ---
    init();
});
