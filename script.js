const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Definisikan karakter-karakter yang tersedia
const characters = {
    warrior: {
        name: "Warrior",
        color: '#ff5555',
        health: 100,
        speed: 7,
        power: 8
    },
    ninja: {
        name: "Ninja",
        color: '#5555ff',
        health: 80,
        speed: 9,
        power: 6
    },
    mage: {
        name: "Mage",
        color: '#aa55ff',
        health: 70,
        speed: 6,
        power: 9
    },
    robot: {
        name: "Robot",
        color: '#55ffaa',
        health: 120,
        speed: 5,
        power: 7
    }
};

// Karakter yang dipilih pemain
let selectedCharacter = null;

// Tambahkan properti untuk kemampuan khusus
const characterAbilities = {
    warrior: {
        name: "Warrior",
        ability: "Shield",
        description: "Membuat perisai yang mengurangi damage",
        cooldown: 300, // 5 detik pada 60 FPS
        currentCooldown: 0
    },
    ninja: {
        name: "Ninja",
        ability: "Dash",
        description: "Bergerak cepat ke depan",
        cooldown: 240, // 4 detik pada 60 FPS
        currentCooldown: 0
    },
    mage: {
        name: "Mage",
        ability: "Fireball",
        description: "Melempar bola api yang menyakitkan",
        cooldown: 180, // 3 detik pada 60 FPS
        currentCooldown: 0
    },
    robot: {
        name: "Robot",
        ability: "Laser",
        description: "Menembakkan laser yang kuat",
        cooldown: 360, // 6 detik pada 60 FPS
        currentCooldown: 0
    }
};

// Karakter pemain (lebih menarik dengan sprite dan animasi)
let player = {
    x: 100,
    y: 450,
    width: 60,
    height: 80,
    vx: 0,
    vy: 0,
    health: 100,
    maxHealth: 100,
    punching: false,
    punchTimer: 0,
    jumping: false,
    facing: 'right', // arah menghadap
    color: '#ff5555', // warna utama karakter
    hitEffect: false, // efek saat kena pukul
    hitTimer: 0, // timer untuk efek kena pukul
    speed: 7,
    power: 8,
    type: 'warrior',
    abilityCooldown: 0,
    hasShield: false,
    shieldTimer: 0,
    comboCount: 0, // jumlah serangan berturut-turut
    comboTimer: 0, // waktu sebelum combo reset
    maxComboTime: 60, // waktu maksimum combo (1 detik pada 60 FPS)
    lastPunchTime: 0 // waktu pukulan terakhir
};

// Karakter musuh (lebih menarik dengan sprite dan animasi)
let enemy = {
    x: 700,
    y: 450,
    width: 60,
    height: 80,
    vx: 0,
    vy: 0,
    health: 100,
    maxHealth: 100,
    punching: false,
    punchTimer: 0,
    jumping: false,
    facing: 'left', // arah menghadap
    color: '#5555ff', // warna utama karakter
    hitEffect: false, // efek saat kena pukul
    hitTimer: 0, // timer untuk efek kena pukul
    speed: 7,
    power: 6,
    type: 'ninja',
    abilityCooldown: 0,
    hasShield: false,
    shieldTimer: 0,
    comboCount: 0, // jumlah serangan berturut-turut
    comboTimer: 0, // waktu sebelum combo reset
    maxComboTime: 60, // waktu maksimum combo (1 detik pada 60 FPS),
    lastPunchTime: 0 // waktu pukulan terakhir
};

const gravity = 0.5;
let gameOver = false;

// Array untuk efek partikel
let particles = [];

// Fungsi untuk memilih karakter
function selectCharacter(characterKey) {
    selectedCharacter = characters[characterKey];

    // Tandai kartu karakter yang dipilih
    document.querySelectorAll('.character-card').forEach(card => {
        card.classList.remove('selected');
        if (card.dataset.character === characterKey) {
            card.classList.add('selected');
        }
    });

    // Aktifkan tombol mulai
    document.getElementById('start-btn').disabled = false;
}

// Fungsi untuk memulai permainan
function startGame() {
    if (!selectedCharacter) return;

    // Sembunyikan layar seleksi dan tampilkan layar permainan
    document.getElementById('selection-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'block';

    // Set nama karakter pemain
    document.getElementById('player-name').textContent = selectedCharacter.name;

    // Inisialisasi pemain dengan karakter yang dipilih
    player = {
        x: 100,
        y: 450,
        width: 60,
        height: 80,
        vx: 0,
        vy: 0,
        health: selectedCharacter.health,
        maxHealth: selectedCharacter.health,
        punching: false,
        punchTimer: 0,
        jumping: false,
        facing: 'right',
        color: selectedCharacter.color,
        hitEffect: false,
        hitTimer: 0,
        speed: selectedCharacter.speed,
        power: selectedCharacter.power
    };

    // Inisialisasi musuh (random)
    const enemyKeys = Object.keys(characters);
    const randomEnemyKey = enemyKeys[Math.floor(Math.random() * enemyKeys.length)];
    const enemyCharacter = characters[randomEnemyKey];

    enemy = {
        x: 700,
        y: 450,
        width: 60,
        height: 80,
        vx: 0,
        vy: 0,
        health: enemyCharacter.health,
        maxHealth: enemyCharacter.health,
        punching: false,
        punchTimer: 0,
        jumping: false,
        facing: 'left',
        color: enemyCharacter.color,
        hitEffect: false,
        hitTimer: 0,
        speed: enemyCharacter.speed,
        power: enemyCharacter.power
    };

    // Set nama musuh
    document.getElementById('enemy-name').textContent = enemyCharacter.name;

    gameOver = false;
    updateHealthBars();
}

// Tambahkan event listener untuk kartu karakter
document.querySelectorAll('.character-card').forEach(card => {
    card.addEventListener('click', () => {
        selectCharacter(card.dataset.character);
    });
});

// Tambahkan event listener untuk tombol mulai
document.getElementById('start-btn').addEventListener('click', startGame);

// Tambahkan event listener untuk kemampuan khusus
document.getElementById('ability-btn').addEventListener('click', () => {
    if (!gameOver && selectedCharacter && player.abilityCooldown <= 0) {
        useSpecialAbility(player);
    }
});

// Fungsi untuk menangani sistem combo
function handleCombo(character) {
    const currentTime = Date.now();

    // Periksa apakah waktu antara pukulan masih dalam batas combo
    if (currentTime - character.lastPunchTime < character.maxComboTime * 16.67) { // 16.67ms per frame pada 60fps
        character.comboCount++;
    } else {
        character.comboCount = 1; // Mulai combo baru
    }

    character.lastPunchTime = currentTime;
    character.comboTimer = character.maxComboTime;
}

// Fungsi untuk menghitung damage berdasarkan combo
function calculateDamage(basePower, comboCount) {
    // Semakin tinggi combo, semakin besar damage (maksimal 2x lipat)
    const comboMultiplier = 1 + (comboCount - 1) * 0.2; // 20% tambahan per combo
    return Math.floor(basePower * Math.min(comboMultiplier, 2)); // Maksimal 2x damage
}

// Kontrol tombol virtual
document.getElementById('left-btn').addEventListener('touchstart', () => {
    player.vx = -player.speed; // Gunakan kecepatan karakter
    player.facing = 'left';
});
document.getElementById('left-btn').addEventListener('touchend', () => player.vx = 0);
document.getElementById('right-btn').addEventListener('touchstart', () => {
    player.vx = player.speed; // Gunakan kecepatan karakter
    player.facing = 'right';
});
document.getElementById('right-btn').addEventListener('touchend', () => player.vx = 0);
document.getElementById('jump-btn').addEventListener('touchstart', () => {
    if (player.y >= 450) player.vy = -10; // Lompat jika di tanah
});
document.getElementById('punch-btn').addEventListener('touchstart', () => {
    if (Math.abs(player.x - enemy.x) < 100) {
        handleCombo(player); // Tangani sistem combo
        let damage = calculateDamage(player.power, player.comboCount); // Hitung damage berdasarkan combo
        if (enemy.hasShield) {
            damage = Math.floor(damage * 0.3); // Shield mengurangi 70% damage
            enemy.shieldTimer = 0; // Hancurkan shield
            enemy.hasShield = false;
        }
        enemy.health -= damage;
        enemy.punching = true;
        enemy.punchTimer = 10; // Efek pukul 10 frame

        // Efek partikel saat kena pukul
        createHitEffect(enemy.x + enemy.width/2, enemy.y + enemy.height/2, '#ff5500', 15);
    }
});

// Kontrol keyboard
document.addEventListener('keydown', (e) => {
    if (e.key === 'a' || e.key === 'A') player.vx = -player.speed; // Gunakan kecepatan karakter
    if (e.key === 'd' || e.key === 'D') player.vx = player.speed; // Gunakan kecepatan karakter
    if (e.key === 'w' || e.key === 'W') {
        if (player.y >= 450) player.vy = -10;
    }
    if (e.key === ' ') {
        if (Math.abs(player.x - enemy.x) < 100) {
            handleCombo(player); // Tangani sistem combo
            let damage = calculateDamage(player.power, player.comboCount); // Hitung damage berdasarkan combo
            if (enemy.hasShield) {
                damage = Math.floor(damage * 0.3); // Shield mengurangi 70% damage
                enemy.shieldTimer = 0; // Hancurkan shield
                enemy.hasShield = false;
            }
            enemy.health -= damage;
            enemy.punching = true;
            enemy.punchTimer = 10;

            // Efek partikel saat kena pukul
            createHitEffect(enemy.x + enemy.width/2, enemy.y + enemy.height/2, '#ff5500', 15);
        }
    }
});
document.addEventListener('keyup', (e) => {
    if (e.key === 'a' || e.key === 'A' || e.key === 'd' || e.key === 'D') player.vx = 0;
});

function update() {
    if (gameOver) return;

    // Update pemain
    player.x += player.vx;
    player.y += player.vy;
    player.vy += gravity;
    if (player.y > 450) {
        player.y = 450;
        player.vy = 0;
    }
    if (player.x < 0) player.x = 0;
    if (player.x > 750) player.x = 750;

    // Update musuh (AI sederhana)
    if (enemy.x < player.x - 50) enemy.vx = enemy.speed / 2; // Gunakan kecepatan karakter musuh
    else if (enemy.x > player.x + 50) enemy.vx = -enemy.speed / 2; // Gunakan kecepatan karakter musuh
    else enemy.vx = 0;
    enemy.x += enemy.vx;
    if (enemy.x < 0) enemy.x = 0;
    if (enemy.x > 750) enemy.x = 750;

    // AI menyerang
    if (Math.abs(enemy.x - player.x) < 100 && !enemy.punching && Math.random() < 0.02) {
        enemy.punching = true;
        enemy.punchTimer = 10;
        if (Math.abs(enemy.x - player.x) < 80) {
            handleCombo(enemy); // Tangani sistem combo untuk musuh
            let damage = calculateDamage(enemy.power, enemy.comboCount); // Hitung damage berdasarkan combo
            if (player.hasShield) {
                damage = Math.floor(damage * 0.3); // Shield mengurangi 70% damage
                player.shieldTimer = 0; // Hancurkan shield
                player.hasShield = false;
            }
            player.health -= damage;

            // Efek partikel saat kena pukul
            createHitEffect(player.x + player.width/2, player.y + player.height/2, '#ff5500', 15);
        }
    }

    // AI menggunakan kemampuan khusus
    if (enemy.abilityCooldown <= 0 && Math.random() < 0.01) { // 1% chance per frame
        useSpecialAbility(enemy);
    }

    // Update animasi pukul
    if (player.punchTimer > 0) player.punchTimer--;
    else player.punching = false;
    if (enemy.punchTimer > 0) enemy.punchTimer--;
    else enemy.punching = false;

    // Update cooldown kemampuan
    if (player.abilityCooldown > 0) player.abilityCooldown--;
    if (enemy.abilityCooldown > 0) enemy.abilityCooldown--;

    // Update shield
    if (player.shieldTimer > 0) player.shieldTimer--;
    else player.hasShield = false;

    if (enemy.shieldTimer > 0) enemy.shieldTimer--;
    else enemy.hasShield = false;

    // Update combo timer
    if (player.comboTimer > 0) player.comboTimer--;
    else if (player.comboCount > 0) player.comboCount = 0; // Reset combo jika timer habis

    if (enemy.comboTimer > 0) enemy.comboTimer--;
    else if (enemy.comboCount > 0) enemy.comboCount = 0; // Reset combo jika timer habis

    // Update efek kena pukul
    if (player.hitTimer > 0) player.hitTimer--;
    else player.hitEffect = false;

    if (enemy.hitTimer > 0) enemy.hitTimer--;
    else enemy.hitEffect = false;

    // Update partikel
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].x += particles[i].vx;
        particles[i].y += particles[i].vy;
        particles[i].vy += 0.1; // gravitasi ringan untuk partikel
        particles[i].life--;

        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }

    // Cek kemenangan
    if (player.health <= 0) {
        player.health = 0;
        updateHealthBars();
        gameOver = true;
    } else if (enemy.health <= 0) {
        enemy.health = 0;
        updateHealthBars();
        gameOver = true;
    }
}

// Fungsi untuk menggunakan kemampuan khusus
function useSpecialAbility(character) {
    if (character.type === 'warrior') {
        // Warrior: Super Shield - perisai yang lebih kuat dan durasi lebih lama
        character.hasShield = true;
        character.shieldTimer = 300; // 5 detik
        character.abilityCooldown = characterAbilities.warrior.cooldown;

        // Efek partikel perisai besar
        for (let i = 0; i < 50; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            const size = Math.random() * 4 + 2;

            particles.push({
                x: character.x + character.width/2,
                y: character.y + character.height/2,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: size,
                color: '#00aaff',
                life: 90
            });
        }

        // Efek ledakan cahaya
        for (let i = 0; i < 100; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 100 + 50;
            const size = Math.random() * 3 + 1;

            particles.push({
                x: character.x + character.width/2,
                y: character.y + character.height/2,
                vx: Math.cos(angle) * (distance / 30),
                vy: Math.sin(angle) * (distance / 30),
                radius: size,
                color: '#ffffff',
                life: 30
            });
        }
    }
    else if (character.type === 'ninja') {
        // Ninja: Ultimate Dash - dash yang lebih cepat dan menyerang
        character.abilityCooldown = characterAbilities.ninja.cooldown;

        // Efek partikel dash besar
        for (let i = 0; i < 30; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            const size = Math.random() * 3 + 1;

            particles.push({
                x: character.x + character.width/2,
                y: character.y + character.height/2,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: size,
                color: '#5555ff',
                life: 45
            });
        }

        // Dash ke arah musuh
        if (character.x < enemy.x) {
            character.vx = character.speed * 4; // Dash sangat cepat
        } else {
            character.vx = -character.speed * 4;
        }

        // Serangan saat dash
        setTimeout(() => {
            if (Math.abs(character.x - enemy.x) < 120) {
                let damage = calculateDamage(character.power * 1.5, character.comboCount); // Damage lebih besar
                if (enemy.hasShield) {
                    damage = Math.floor(damage * 0.3);
                    enemy.shieldTimer = 0;
                    enemy.hasShield = false;
                }
                enemy.health -= damage;

                // Efek partikel saat mengenai musuh
                createHitEffect(enemy.x + enemy.width/2, enemy.y + enemy.height/2, '#5555ff', 25);
            }
        }, 300); // 0.5 detik setelah dash
    }
    else if (character.type === 'mage') {
        // Mage: Meteor Shower - hujan meteor dari langit
        character.abilityCooldown = characterAbilities.mage.cooldown;

        // Efek partikel awal
        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            const size = Math.random() * 4 + 2;

            particles.push({
                x: character.x + character.width/2,
                y: character.y + character.height/2,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: size,
                color: '#ff5500',
                life: 40
            });
        }

        // Hujan meteor
        for (let i = 0; i < 15; i++) {
            setTimeout(() => {
                // Lokasi acak di atas musuh
                const meteorX = enemy.x + Math.random() * 200 - 100;
                const meteorY = 0;

                // Efek meteor jatuh
                for (let j = 0; j < 10; j++) {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = Math.random() * 4 + 2;
                    const size = Math.random() * 3 + 2;

                    particles.push({
                        x: meteorX,
                        y: meteorY,
                        vx: Math.cos(angle) * speed,
                        vy: Math.sin(angle) * speed,
                        radius: size,
                        color: '#ff5500',
                        life: 60
                    });
                }

                // Serangan saat meteor mengenai tanah
                if (Math.abs(meteorX - enemy.x) < 100) {
                    let damage = calculateDamage(character.power * 0.8, character.comboCount); // Damage sedang
                    if (enemy.hasShield) {
                        damage = Math.floor(damage * 0.3);
                        enemy.shieldTimer = 0;
                        enemy.hasShield = false;
                    }
                    enemy.health -= damage;

                    // Efek ledakan
                    createHitEffect(meteorX, 500, '#ff5500', 30);
                }
            }, i * 300); // Setiap meteor jatuh setiap 0.5 detik
        }
    }
    else if (character.type === 'robot') {
        // Robot: Energy Beam - sinar energi yang panjang dan kuat
        character.abilityCooldown = characterAbilities.robot.cooldown;

        // Efek partikel awal
        for (let i = 0; i < 30; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 1;
            const size = Math.random() * 3 + 1;

            particles.push({
                x: character.x,
                y: character.y + character.height/2,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: size,
                color: '#ff0000',
                life: 35
            });
        }

        // Sinarmu energi
        setTimeout(() => {
            // Cek apakah musuh dalam jarak sinar
            if (Math.abs(character.x - enemy.x) < 300) { // Jarak sinar
                let damage = calculateDamage(character.power * 2, character.comboCount); // Damage besar
                if (enemy.hasShield) {
                    damage = Math.floor(damage * 0.3);
                    enemy.shieldTimer = 0;
                    enemy.hasShield = false;
                }
                enemy.health -= damage;

                // Efek ledakan besar
                createHitEffect(enemy.x + enemy.width/2, enemy.y + enemy.height/2, '#ff0000', 40);
            }
        }, 500); // 0.5 detik setelah aktivasi

        // Efek sinar
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const size = Math.random() * 4 + 2;
                const color = i % 2 === 0 ? '#ff0000' : '#ff5555';

                particles.push({
                    x: character.x + (character.facing === 'right' ? character.width : -size),
                    y: character.y + character.height/2,
                    vx: character.facing === 'right' ? 10 : -10,
                    vy: (Math.random() - 0.5) * 4,
                    radius: size,
                    color: color,
                    life: 20
                });
            }, i * 20); // Partikel sinar secara bertahap
        }
    }
}

// Fungsi untuk membuat efek partikel
function createHitEffect(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 1;
        const size = Math.random() * 4 + 2;
        const lifetime = Math.random() * 30 + 20;

        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: size,
            color: color,
            life: lifetime,
            maxLife: lifetime
        });
    }
}

// Fungsi untuk mereset game
function resetGame() {
    if (!selectedCharacter) return;

    // Inisialisasi pemain dengan karakter yang dipilih
    player = {
        x: 100,
        y: 450,
        width: 60,
        height: 80,
        vx: 0,
        vy: 0,
        health: selectedCharacter.health,
        maxHealth: selectedCharacter.health,
        punching: false,
        punchTimer: 0,
        jumping: false,
        facing: 'right',
        color: selectedCharacter.color,
        hitEffect: false,
        hitTimer: 0,
        speed: selectedCharacter.speed,
        power: selectedCharacter.power
    };

    // Inisialisasi musuh (random)
    const enemyKeys = Object.keys(characters);
    const randomEnemyKey = enemyKeys[Math.floor(Math.random() * enemyKeys.length)];
    const enemyCharacter = characters[randomEnemyKey];

    enemy = {
        x: 700,
        y: 450,
        width: 60,
        height: 80,
        vx: 0,
        vy: 0,
        health: enemyCharacter.health,
        maxHealth: enemyCharacter.health,
        punching: false,
        punchTimer: 0,
        jumping: false,
        facing: 'left',
        color: enemyCharacter.color,
        hitEffect: false,
        hitTimer: 0,
        speed: enemyCharacter.speed,
        power: enemyCharacter.power
    };

    // Set nama musuh
    document.getElementById('enemy-name').textContent = enemyCharacter.name;

    gameOver = false;
    updateHealthBars();
}

// Deteksi klik untuk tombol restart
canvas.addEventListener('click', (e) => {
    if (gameOver) {
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        // Cek apakah klik di area tombol restart
        if (clickX > 325 && clickX < 475 && clickY > 360 && clickY < 400) {
            resetGame();
        }
    }
});

function drawCharacter(x, y, width, height, color, facing, punching, jumping) {
    // Gambar karakter berdasarkan tipe
    if (selectedCharacter && (player.x === x && player.y === y)) {
        // Pemain
        // Jika kena pukul, tampilkan efek berkedip
        if (player.hitEffect) {
            ctx.globalAlpha = 0.5; // Efek berkedip saat kena pukul
        }

        if (player.type === 'warrior') {
            // Warrior - lebih besar dan berotot
            ctx.fillRect(x, y, width, height);

            // Kepala
            ctx.fillStyle = '#ffcc99';
            ctx.beginPath();
            ctx.arc(x + width/2, y - 10, 12, 0, Math.PI * 2);
            ctx.fill();

            // Helm
            ctx.fillStyle = '#aaa';
            ctx.fillRect(x + width/2 - 15, y - 25, 30, 15);

            // Mata
            ctx.fillStyle = '#000';
            if (facing === 'right') {
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kiri
            } else {
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kiri
            }

            // Tangan
            ctx.fillStyle = '#ffcc99';
            if (punching) {
                // Tangan saat meninju
                if (facing === 'right') {
                    ctx.fillRect(x + width, y + 15, 25, 8); // tangan kanan maju
                } else {
                    ctx.fillRect(x - 25, y + 15, 25, 8); // tangan kiri maju
                }
            } else {
                // Tangan normal
                ctx.fillRect(x - 8, y + 15, 8, 20); // tangan kiri
                ctx.fillRect(x + width, y + 15, 8, 20); // tangan kanan
            }

            // Kaki
            ctx.fillStyle = color;
            ctx.fillRect(x - 5, y + height, 10, 20); // kaki kiri
            ctx.fillRect(x + width - 5, y + height, 10, 20); // kaki kanan

            // Pedang saat meninju
            if (punching) {
                ctx.fillStyle = '#888';
                if (facing === 'right') {
                    ctx.fillRect(x + width + 10, y + 15, 20, 5);
                } else {
                    ctx.fillRect(x - 30, y + 15, 20, 5);
                }
            }
        }
        else if (player.type === 'ninja') {
            // Ninja - lebih ramping dan gelap
            ctx.fillRect(x, y, width, height);

            // Kepala
            ctx.fillStyle = '#ffcc99';
            ctx.beginPath();
            ctx.arc(x + width/2, y - 10, 12, 0, Math.PI * 2);
            ctx.fill();

            // Topeng ninja
            ctx.fillStyle = '#000';
            ctx.fillRect(x + width/2 - 12, y - 15, 24, 10);

            // Mata
            ctx.fillStyle = '#fff';
            if (facing === 'right') {
                ctx.fillRect(x + width/2 + 2, y - 12, 4, 4); // mata kanan
                ctx.fillRect(x + width/2 - 6, y - 12, 4, 4); // mata kiri
            } else {
                ctx.fillRect(x + width/2 - 6, y - 12, 4, 4); // mata kanan
                ctx.fillRect(x + width/2 + 2, y - 12, 4, 4); // mata kiri
            }

            // Tangan
            ctx.fillStyle = '#ffcc99';
            if (punching) {
                // Tangan saat meninju
                if (facing === 'right') {
                    ctx.fillRect(x + width, y + 15, 25, 8); // tangan kanan maju
                } else {
                    ctx.fillRect(x - 25, y + 15, 25, 8); // tangan kiri maju
                }
            } else {
                // Tangan normal
                ctx.fillRect(x - 8, y + 15, 8, 20); // tangan kiri
                ctx.fillRect(x + width, y + 15, 8, 20); // tangan kanan
            }

            // Kaki
            ctx.fillStyle = color;
            ctx.fillRect(x - 5, y + height, 10, 20); // kaki kiri
            ctx.fillRect(x + width - 5, y + height, 10, 20); // kaki kanan

            // Kunai saat meninju
            if (punching) {
                ctx.fillStyle = '#aaa';
                if (facing === 'right') {
                    ctx.fillRect(x + width + 10, y + 15, 15, 3);
                } else {
                    ctx.fillRect(x - 25, y + 15, 15, 3);
                }
            }
        }
        else if (player.type === 'mage') {
            // Mage - dengan jubah dan tongkat
            ctx.fillRect(x, y, width, height);

            // Kepala
            ctx.fillStyle = '#ffcc99';
            ctx.beginPath();
            ctx.arc(x + width/2, y - 10, 12, 0, Math.PI * 2);
            ctx.fill();

            // Topi penyihir
            ctx.fillStyle = '#7700aa';
            ctx.beginPath();
            ctx.moveTo(x + width/2 - 15, y - 25);
            ctx.lineTo(x + width/2 + 15, y - 25);
            ctx.lineTo(x + width/2, y - 40);
            ctx.closePath();
            ctx.fill();

            // Mata
            ctx.fillStyle = '#000';
            if (facing === 'right') {
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kiri
            } else {
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kiri
            }

            // Tangan
            ctx.fillStyle = '#ffcc99';
            if (punching) {
                // Tangan saat meninju
                if (facing === 'right') {
                    ctx.fillRect(x + width, y + 15, 25, 8); // tangan kanan maju
                } else {
                    ctx.fillRect(x - 25, y + 15, 25, 8); // tangan kiri maju
                }
            } else {
                // Tangan normal
                ctx.fillRect(x - 8, y + 15, 8, 20); // tangan kiri
                ctx.fillRect(x + width, y + 15, 8, 20); // tangan kanan
            }

            // Kaki
            ctx.fillStyle = color;
            ctx.fillRect(x - 5, y + height, 10, 20); // kaki kiri
            ctx.fillRect(x + width - 5, y + height, 10, 20); // kaki kanan

            // Tongkat sihir saat meninju
            if (punching) {
                ctx.fillStyle = '#8B4513';
                if (facing === 'right') {
                    ctx.fillRect(x + width + 10, y + 15, 5, 20);
                    // Bola sihir
                    ctx.fillStyle = '#00ffff';
                    ctx.beginPath();
                    ctx.arc(x + width + 15, y + 35, 5, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.fillRect(x - 15, y + 15, 5, 20);
                    // Bola sihir
                    ctx.fillStyle = '#00ffff';
                    ctx.beginPath();
                    ctx.arc(x - 10, y + 35, 5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
        else if (player.type === 'robot') {
            // Robot - persegi dan mekanis
            ctx.fillRect(x, y, width, height);

            // Kepala robot
            ctx.fillStyle = '#aaa';
            ctx.fillRect(x + width/2 - 12, y - 20, 24, 15);

            // Mata robot
            ctx.fillStyle = '#ff0000';
            if (facing === 'right') {
                ctx.fillRect(x + width/2 - 5, y - 15, 4, 4); // mata kanan
                ctx.fillRect(x + width/2 + 1, y - 15, 4, 4); // mata kiri
            } else {
                ctx.fillRect(x + width/2 + 1, y - 15, 4, 4); // mata kanan
                ctx.fillRect(x + width/2 - 5, y - 15, 4, 4); // mata kiri
            }

            // Tangan robot
            ctx.fillStyle = '#888';
            if (punching) {
                // Tangan saat meninju
                if (facing === 'right') {
                    ctx.fillRect(x + width, y + 15, 25, 8); // tangan kanan maju
                } else {
                    ctx.fillRect(x - 25, y + 15, 25, 8); // tangan kiri maju
                }
            } else {
                // Tangan normal
                ctx.fillRect(x - 8, y + 15, 8, 20); // tangan kiri
                ctx.fillRect(x + width, y + 15, 8, 20); // tangan kanan
            }

            // Kaki robot
            ctx.fillStyle = color;
            ctx.fillRect(x - 5, y + height, 10, 20); // kaki kiri
            ctx.fillRect(x + width - 5, y + height, 10, 20); // kaki kanan

            // Laser robot saat meninju
            if (punching) {
                ctx.fillStyle = '#ff0000';
                if (facing === 'right') {
                    ctx.fillRect(x + width + 10, y + 17, 25, 4);
                } else {
                    ctx.fillRect(x - 35, y + 17, 25, 4);
                }
            }
        }
        else {
            // Default - karakter biasa
            ctx.fillRect(x, y, width, height);

            // Kepala
            ctx.fillStyle = '#ffcc99';
            ctx.beginPath();
            ctx.arc(x + width/2, y - 10, 12, 0, Math.PI * 2);
            ctx.fill();

            // Mata
            ctx.fillStyle = '#000';
            if (facing === 'right') {
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kiri
            } else {
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kiri
            }

            // Tangan
            ctx.fillStyle = '#ffcc99';
            if (punching) {
                // Tangan saat meninju
                if (facing === 'right') {
                    ctx.fillRect(x + width, y + 15, 25, 8); // tangan kanan maju
                } else {
                    ctx.fillRect(x - 25, y + 15, 25, 8); // tangan kiri maju
                }
            } else {
                // Tangan normal
                ctx.fillRect(x - 8, y + 15, 8, 20); // tangan kiri
                ctx.fillRect(x + width, y + 15, 8, 20); // tangan kanan
            }

            // Kaki
            ctx.fillStyle = color;
            ctx.fillRect(x - 5, y + height, 10, 20); // kaki kiri
            ctx.fillRect(x + width - 5, y + height, 10, 20); // kaki kanan
        }
    }
    else {
        // Musuh - gunakan tipe musuh
        // Jika kena pukul, tampilkan efek berkedip
        if (enemy.hitEffect) {
            ctx.globalAlpha = 0.5; // Efek berkedip saat kena pukul
        }

        if (enemy.type === 'warrior') {
            // Warrior - lebih besar dan berotot
            ctx.fillRect(x, y, width, height);

            // Kepala
            ctx.fillStyle = '#ffcc99';
            ctx.beginPath();
            ctx.arc(x + width/2, y - 10, 12, 0, Math.PI * 2);
            ctx.fill();

            // Helm
            ctx.fillStyle = '#aaa';
            ctx.fillRect(x + width/2 - 15, y - 25, 30, 15);

            // Mata
            ctx.fillStyle = '#000';
            if (facing === 'right') {
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kiri
            } else {
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kiri
            }

            // Tangan
            ctx.fillStyle = '#ffcc99';
            if (punching) {
                // Tangan saat meninju
                if (facing === 'right') {
                    ctx.fillRect(x + width, y + 15, 25, 8); // tangan kanan maju
                } else {
                    ctx.fillRect(x - 25, y + 15, 25, 8); // tangan kiri maju
                }
            } else {
                // Tangan normal
                ctx.fillRect(x - 8, y + 15, 8, 20); // tangan kiri
                ctx.fillRect(x + width, y + 15, 8, 20); // tangan kanan
            }

            // Kaki
            ctx.fillStyle = color;
            ctx.fillRect(x - 5, y + height, 10, 20); // kaki kiri
            ctx.fillRect(x + width - 5, y + height, 10, 20); // kaki kanan

            // Pedang saat meninju
            if (punching) {
                ctx.fillStyle = '#888';
                if (facing === 'right') {
                    ctx.fillRect(x + width + 10, y + 15, 20, 5);
                } else {
                    ctx.fillRect(x - 30, y + 15, 20, 5);
                }
            }
        }
        else if (enemy.type === 'ninja') {
            // Ninja - lebih ramping dan gelap
            ctx.fillRect(x, y, width, height);

            // Kepala
            ctx.fillStyle = '#ffcc99';
            ctx.beginPath();
            ctx.arc(x + width/2, y - 10, 12, 0, Math.PI * 2);
            ctx.fill();

            // Topeng ninja
            ctx.fillStyle = '#000';
            ctx.fillRect(x + width/2 - 12, y - 15, 24, 10);

            // Mata
            ctx.fillStyle = '#fff';
            if (facing === 'right') {
                ctx.fillRect(x + width/2 + 2, y - 12, 4, 4); // mata kanan
                ctx.fillRect(x + width/2 - 6, y - 12, 4, 4); // mata kiri
            } else {
                ctx.fillRect(x + width/2 - 6, y - 12, 4, 4); // mata kanan
                ctx.fillRect(x + width/2 + 2, y - 12, 4, 4); // mata kiri
            }

            // Tangan
            ctx.fillStyle = '#ffcc99';
            if (punching) {
                // Tangan saat meninju
                if (facing === 'right') {
                    ctx.fillRect(x + width, y + 15, 25, 8); // tangan kanan maju
                } else {
                    ctx.fillRect(x - 25, y + 15, 25, 8); // tangan kiri maju
                }
            } else {
                // Tangan normal
                ctx.fillRect(x - 8, y + 15, 8, 20); // tangan kiri
                ctx.fillRect(x + width, y + 15, 8, 20); // tangan kanan
            }

            // Kaki
            ctx.fillStyle = color;
            ctx.fillRect(x - 5, y + height, 10, 20); // kaki kiri
            ctx.fillRect(x + width - 5, y + height, 10, 20); // kaki kanan

            // Kunai saat meninju
            if (punching) {
                ctx.fillStyle = '#aaa';
                if (facing === 'right') {
                    ctx.fillRect(x + width + 10, y + 15, 15, 3);
                } else {
                    ctx.fillRect(x - 25, y + 15, 15, 3);
                }
            }
        }
        else if (enemy.type === 'mage') {
            // Mage - dengan jubah dan tongkat
            ctx.fillRect(x, y, width, height);

            // Kepala
            ctx.fillStyle = '#ffcc99';
            ctx.beginPath();
            ctx.arc(x + width/2, y - 10, 12, 0, Math.PI * 2);
            ctx.fill();

            // Topi penyihir
            ctx.fillStyle = '#7700aa';
            ctx.beginPath();
            ctx.moveTo(x + width/2 - 15, y - 25);
            ctx.lineTo(x + width/2 + 15, y - 25);
            ctx.lineTo(x + width/2, y - 40);
            ctx.closePath();
            ctx.fill();

            // Mata
            ctx.fillStyle = '#000';
            if (facing === 'right') {
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kiri
            } else {
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kiri
            }

            // Tangan
            ctx.fillStyle = '#ffcc99';
            if (punching) {
                // Tangan saat meninju
                if (facing === 'right') {
                    ctx.fillRect(x + width, y + 15, 25, 8); // tangan kanan maju
                } else {
                    ctx.fillRect(x - 25, y + 15, 25, 8); // tangan kiri maju
                }
            } else {
                // Tangan normal
                ctx.fillRect(x - 8, y + 15, 8, 20); // tangan kiri
                ctx.fillRect(x + width, y + 15, 8, 20); // tangan kanan
            }

            // Kaki
            ctx.fillStyle = color;
            ctx.fillRect(x - 5, y + height, 10, 20); // kaki kiri
            ctx.fillRect(x + width - 5, y + height, 10, 20); // kaki kanan

            // Tongkat sihir saat meninju
            if (punching) {
                ctx.fillStyle = '#8B4513';
                if (facing === 'right') {
                    ctx.fillRect(x + width + 10, y + 15, 5, 20);
                    // Bola sihir
                    ctx.fillStyle = '#00ffff';
                    ctx.beginPath();
                    ctx.arc(x + width + 15, y + 35, 5, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.fillRect(x - 15, y + 15, 5, 20);
                    // Bola sihir
                    ctx.fillStyle = '#00ffff';
                    ctx.beginPath();
                    ctx.arc(x - 10, y + 35, 5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
        else if (enemy.type === 'robot') {
            // Robot - persegi dan mekanis
            ctx.fillRect(x, y, width, height);

            // Kepala robot
            ctx.fillStyle = '#aaa';
            ctx.fillRect(x + width/2 - 12, y - 20, 24, 15);

            // Mata robot
            ctx.fillStyle = '#ff0000';
            if (facing === 'right') {
                ctx.fillRect(x + width/2 - 5, y - 15, 4, 4); // mata kanan
                ctx.fillRect(x + width/2 + 1, y - 15, 4, 4); // mata kiri
            } else {
                ctx.fillRect(x + width/2 + 1, y - 15, 4, 4); // mata kanan
                ctx.fillRect(x + width/2 - 5, y - 15, 4, 4); // mata kiri
            }

            // Tangan robot
            ctx.fillStyle = '#888';
            if (punching) {
                // Tangan saat meninju
                if (facing === 'right') {
                    ctx.fillRect(x + width, y + 15, 25, 8); // tangan kanan maju
                } else {
                    ctx.fillRect(x - 25, y + 15, 25, 8); // tangan kiri maju
                }
            } else {
                // Tangan normal
                ctx.fillRect(x - 8, y + 15, 8, 20); // tangan kiri
                ctx.fillRect(x + width, y + 15, 8, 20); // tangan kanan
            }

            // Kaki robot
            ctx.fillStyle = color;
            ctx.fillRect(x - 5, y + height, 10, 20); // kaki kiri
            ctx.fillRect(x + width - 5, y + height, 10, 20); // kaki kanan

            // Laser robot saat meninju
            if (punching) {
                ctx.fillStyle = '#ff0000';
                if (facing === 'right') {
                    ctx.fillRect(x + width + 10, y + 17, 25, 4);
                } else {
                    ctx.fillRect(x - 35, y + 17, 25, 4);
                }
            }
        }
        else {
            // Default - karakter biasa
            ctx.fillRect(x, y, width, height);

            // Kepala
            ctx.fillStyle = '#ffcc99';
            ctx.beginPath();
            ctx.arc(x + width/2, y - 10, 12, 0, Math.PI * 2);
            ctx.fill();

            // Mata
            ctx.fillStyle = '#000';
            if (facing === 'right') {
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kiri
            } else {
                ctx.fillRect(x + width/2 - 6, y - 12, 3, 3); // mata kanan
                ctx.fillRect(x + width/2 + 3, y - 12, 3, 3); // mata kiri
            }

            // Tangan
            ctx.fillStyle = '#ffcc99';
            if (punching) {
                // Tangan saat meninju
                if (facing === 'right') {
                    ctx.fillRect(x + width, y + 15, 25, 8); // tangan kanan maju
                } else {
                    ctx.fillRect(x - 25, y + 15, 25, 8); // tangan kiri maju
                }
            } else {
                // Tangan normal
                ctx.fillRect(x - 8, y + 15, 8, 20); // tangan kiri
                ctx.fillRect(x + width, y + 15, 8, 20); // tangan kanan
            }

            // Kaki
            ctx.fillStyle = color;
            ctx.fillRect(x - 5, y + height, 10, 20); // kaki kiri
            ctx.fillRect(x + width - 5, y + height, 10, 20); // kaki kanan
        }
    }

    // Gambar shield jika aktif
    if ((player.x === x && player.y === y && player.hasShield) ||
        (enemy.x === x && enemy.y === y && enemy.hasShield)) {
        ctx.globalAlpha = 0.4;
        ctx.strokeStyle = '#00aaff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x + width/2, y + height/2, width/2 + 10, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Reset alpha ke 1.0
    ctx.globalAlpha = 1.0;
}

function draw() {
    // Background dengan gradasi langit
    const gradient = ctx.createLinearGradient(0, 0, 0, 600);
    gradient.addColorStop(0, "#87CEEB");
    gradient.addColorStop(1, "#1E90FF");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 600);

    // Gambar awan
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(100, 80, 30, 0, Math.PI * 2);
    ctx.arc(140, 70, 40, 0, Math.PI * 2);
    ctx.arc(180, 80, 30, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(600, 100, 30, 0, Math.PI * 2);
    ctx.arc(640, 90, 40, 0, Math.PI * 2);
    ctx.arc(680, 100, 30, 0, Math.PI * 2);
    ctx.fill();

    // Tanah dengan tekstur
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, 500, 800, 100);
    
    // Detail tanah
    ctx.fillStyle = '#A0522D';
    for (let i = 0; i < 800; i += 40) {
        ctx.fillRect(i, 500, 20, 5);
    }

    // Gambar pemain
    drawCharacter(player.x, player.y, player.width, player.height, player.color, player.facing, player.punching, player.jumping);

    // Gambar musuh
    drawCharacter(enemy.x, enemy.y, enemy.width, enemy.height, enemy.color, enemy.facing, enemy.punching, enemy.jumping);

    // Gambar partikel
    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // Gunakan alpha berdasarkan sisa usia partikel
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0; // Reset alpha
    }

    // Update health bars
    updateHealthBars();

    // Gambar combo counter jika aktif
    if (player.comboCount > 1) {
        ctx.save();
        ctx.font = 'bold 24px Arial';
        ctx.fillStyle = '#ffff00';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 10;
        ctx.fillText(`COMBO x${player.comboCount}!`, player.x + player.width/2, player.y - 30);
        ctx.restore();
    }

    if (enemy.comboCount > 1) {
        ctx.save();
        ctx.font = 'bold 24px Arial';
        ctx.fillStyle = '#ffff00';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 10;
        ctx.fillText(`COMBO x${enemy.comboCount}!`, enemy.x + enemy.width/2, enemy.y - 30);
        ctx.restore();
    }

    // Tampilkan pesan kemenangan/kalah
    if (gameOver) {
        // Efek latar belakang saat game over
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, 800, 600);

        // Kotak pesan
        ctx.fillStyle = 'rgba(20, 20, 20, 0.9)';
        ctx.fillRect(250, 200, 300, 200);

        // Border untuk kotak pesan
        ctx.strokeStyle = '#ffcc00';
        ctx.lineWidth = 3;
        ctx.strokeRect(250, 200, 300, 200);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';

        if (player.health <= 0) {
            ctx.fillStyle = '#ff5555';
            ctx.fillText('KALAH!', 400, 280);
            ctx.fillStyle = '#ffffff';
            ctx.font = '24px Arial';
            ctx.fillText('Musuh Menang!', 400, 330);
        } else if (enemy.health <= 0) {
            ctx.fillStyle = '#55ff55';
            ctx.fillText('MENANG!', 400, 280);
            ctx.fillStyle = '#ffffff';
            ctx.font = '24px Arial';
            ctx.fillText('Kamu Menang!', 400, 330);
        }

        // Tambahkan tombol restart
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(325, 360, 150, 40);
        ctx.fillStyle = '#000';
        ctx.font = '20px Arial';
        ctx.fillText('Main Lagi', 400, 385);

        ctx.textAlign = 'left';
    }
}

function updateHealthBars() {
    const playerHealthPercent = (player.health / player.maxHealth) * 100;
    const enemyHealthPercent = (enemy.health / enemy.maxHealth) * 100;

    document.getElementById('player-health-bar').style.width = playerHealthPercent + '%';
    document.getElementById('enemy-health-bar').style.width = enemyHealthPercent + '%';

    // Tambahkan efek warna berdasarkan jumlah health
    const playerBar = document.getElementById('player-health-bar');
    const enemyBar = document.getElementById('enemy-health-bar');

    if (player.health < player.maxHealth * 0.3) {
        playerBar.style.background = 'linear-gradient(to right, #ff0000, #ff6600)';
    } else if (player.health < player.maxHealth * 0.6) {
        playerBar.style.background = 'linear-gradient(to right, #ff6600, #ffff00)';
    } else {
        playerBar.style.background = 'linear-gradient(to right, #ff0000, #ff6600)';
    }

    if (enemy.health < enemy.maxHealth * 0.3) {
        enemyBar.style.background = 'linear-gradient(to right, #ff0000, #ff6600)';
    } else if (enemy.health < enemy.maxHealth * 0.6) {
        enemyBar.style.background = 'linear-gradient(to right, #ff6600, #ffff00)';
    } else {
        enemyBar.style.background = 'linear-gradient(to right, #ff0000, #ff6600)';
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Mulai game loop
updateHealthBars();
gameLoop();