// ========== SOUND SETUP ==========
let rollingSound = new Audio('dice-142528.mp3')
let winSound = new Audio('victory-chime-366449.mp3')
let ladderSound = new Audio('ladder-76052.mp3')
let snakeSound = new Audio('snake-rattle-sound-hq-240150.mp3')

// 🎶 Background Music
let bgMusic = new Audio('relaxing-guitar-loop-v5-245859.mp3')
bgMusic.loop = true
bgMusic.volume = 0.3

// small helper so rapid clicks still replay short sfx
function playSfx(audio) {
    try {
        audio.currentTime = 0
        audio.play()
    } catch (e) {
        // ignore playback errors (autoplay restrictions etc.)
    }
}

// try autoplay, else first user click par play
window.onload = () => {
    bgMusic.play().catch(() => {
        document.body.addEventListener("click", () => {
            bgMusic.play()
        }, { once: true })
    })
}

// ========== GAME STATE ==========
let tog = 1
let p1sum = 0
let p2sum = 0

// Ladders & Snakes mapping (from -> to)
const ladders = {
    1: 38, 4: 14, 8: 30, 21: 42,
    28: 76, 50: 67, 71: 92, 80: 99
}
const snakes = {
    32: 10, 36: 6, 48: 26, 62: 18,
    88: 24, 95: 56, 97: 78
}

// check if landed on snake or ladder
function applySnakeOrLadder(pos) {
    if (ladders[pos]) return { newPos: ladders[pos], type: 'ladder' }
    if (snakes[pos])  return { newPos: snakes[pos],  type: 'snake' }
    return { newPos: pos, type: null }
}

// ========== CORE MOVE FUNCTION ==========
function play(player, psum, correction, num) {
    let sum

    if (psum === 'p1sum') {
        p1sum += num
        if (p1sum > 100) p1sum -= num
        let result = applySnakeOrLadder(p1sum)
        if (result.type === 'ladder') playSfx(ladderSound)
        if (result.type === 'snake')  playSfx(snakeSound)
        p1sum = result.newPos
        sum = p1sum
    }

    if (psum === 'p2sum') {
        p2sum += num
        if (p2sum > 100) p2sum -= num
        let result = applySnakeOrLadder(p2sum)
        if (result.type === 'ladder') playSfx(ladderSound)
        if (result.type === 'snake')  playSfx(snakeSound)
        p2sum = result.newPos
        sum = p2sum
    }

    const el = document.getElementById(`${player}`)
    el.style.transition = `linear all .5s`

    if (sum < 10) {
        el.style.left = `${(sum - 1) * 62}px`
        el.style.top  = `${-0 * 62 - correction}px`
    }
    else if (sum === 100) {
        playSfx(winSound)
        if (player === 'p1') {
            alert("Red Won !!")
        } else if (player === 'p2') {
            alert("Yellow Won !!")
        }
        location.reload()
    }
    else {
        // grid positioning logic (unchanged)
        const numarr = Array.from(String(sum))
        const n1 = Number(numarr.shift()) // tens
        const n2 = Number(numarr.pop())   // ones

        if (n1 % 2 !== 0) { // odd row from left to right
            if (n2 === 0) {
                el.style.left = `${9 * 62}px`
                el.style.top  = `${(-n1 + 1) * 62 - correction}px`
            } else {
                el.style.left = `${(9 - (n2 - 1)) * 62}px`
                el.style.top  = `${-n1 * 62 - correction}px`
            }
        } else { // even row from right to left
            if (n2 === 0) {
                el.style.left = `0px`
                el.style.top  = `${(-n1 + 1) * 62 - correction}px`
            } else {
                el.style.left = `${(n2 - 1) * 62}px`
                el.style.top  = `${-n1 * 62 - correction}px`
            }
        }
    }
}

// ========== DICE ROLL ==========
document.getElementById("diceBtn").addEventListener("click", function () {
    playSfx(rollingSound)
    const num = Math.floor(Math.random() * 6) + 1
    document.getElementById("dice").innerText = num

    if (tog % 2 !== 0) {
        document.getElementById('tog').innerText = "Yellow's Turn : "
        play('p1', 'p1sum', 0, num)
    } else {
        document.getElementById('tog').innerText = "Red's Turn : "
        play('p2', 'p2sum', 55, num)
    }
    tog++
})

