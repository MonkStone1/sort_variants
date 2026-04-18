const container = document.getElementById("container");
const timerDisplay = document.getElementById("timer");
const complexityDisplay = document.getElementById("complexity");
const descDisplay = document.getElementById("descriptionText");
const sizeSlider = document.getElementById("sizeSlider");
const sizeValDisplay = document.getElementById("sizeVal");
const allButtons = document.querySelectorAll("button");

let array = [];
let isSorting = false;
let startTime;
let timerInterval;

let ARRAY_SIZE = 50;
const DELAY = 40; 

// Web Audio API Context
let audioCtx = null;

function playNote(freq, type, duration) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = freq;
    gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
}

function playChangeSound(val) {
    playNote(200 + val, 'triangle', 0.05);
}

function playSortedSound(val) {
    playNote(600 + val, 'sine', 0.1);
}

const sortDescriptions = {
    bubbleSort: "Compares adjacent elements. Swaps them if they are in the wrong order. Repeats this process until you sort the array completely.",
    selectionSort: "Divides your array into a sorted and an unsorted region. Finds the minimum element in the unsorted region. Swaps it with the first unsorted element.",
    insertionSort: "Builds your sorted array one element at a time. Takes the next element. Inserts it into the correct position within the sorted portion.",
    quickSort: "Picks a pivot element. Partitions your array into elements less than the pivot and elements greater than the pivot. Sorts the sub-arrays recursively.",
    mergeSort: "Divides your array into two halves. Sorts each half recursively. Merges the sorted halves back together.",
    shellSort: "Generalizes insertion sort. Sorts elements separated by a gap. Reduces the gap progressively until it reaches one.",
    cocktailSort: "Operates like bubble sort. Traverses your array in both directions alternately. Moves the largest item to the end. Moves the smallest item to the beginning.",
    gnomeSort: "Moves a single element to its proper place. Steps forward if elements are in order. Steps backward and swaps if they are out of order.",
    oddEvenSort: "Compares and swaps elements at odd and even index pairs. Alternates between odd and even phases until you sort the array.",
    combSort: "Improves upon bubble sort. Uses a gap larger than one to compare elements. Shrinks the gap by a constant factor until it reaches one.",
    heapSort: "Builds a max-heap data structure from your array. Extracts the maximum element. Places it at the end. Rebuilds the heap and repeats.",
    cycleSort: "Minimizes the number of memory writes. Finds the correct position for each element. Rotates elements through a cycle to their correct places.",
    bitonicSort: "Creates bitonic sequences. Merges them into a fully sorted sequence. Works best for parallel processing.",
    pancakeSort: "Reverses the order of prefixes of your array. Finds the maximum element. Flips the array to move it to the end.",
    stoogeSort: "Sorts the first two-thirds of your array. Sorts the last two-thirds. Sorts the first two-thirds again. Runs very inefficiently.",
    radixSort: "Sorts elements digit by digit. Processes the least significant digit first. Uses a stable counting sort as a subroutine.",
    slowSort: "Employs a multiply and surrender strategy. Finds the maximum of two halves. Places it at the end. Recursively sorts the rest.",
    bogoSort: "Randomizes your array order. Checks if the array is sorted. Repeats until sorted by pure chance."
};

resetArray();

function updateSize() {
    if (isSorting) return;
    ARRAY_SIZE = parseInt(sizeSlider.value);
    sizeValDisplay.innerText = ARRAY_SIZE;
    resetArray();
}

function resetArray() {
    if (isSorting) return;
    container.innerHTML = "";
    array = [];
    timerDisplay.innerText = "0ms";
    complexityDisplay.innerText = "---";
    descDisplay.innerText = "Select an algorithm to see how it works.";
    
    for (let i = 0; i < ARRAY_SIZE; i++) {
        const val = Math.floor(Math.random() * 450) + 15;
        array.push(val);
        const bar = document.createElement("div");
        bar.style.height = `${val}px`;
        bar.classList.add("bar");
        container.appendChild(bar);
        setTimeout(() => bar.classList.add("show"), i * 10);
    }
}

function sleep(ms) {
    return new Promise(res => setTimeout(res, ms));
}

function startTimer() {
    startTime = performance.now();
    timerInterval = setInterval(() => {
        timerDisplay.innerText = `${(performance.now() - startTime).toFixed(0)}ms`;
    }, 10);
}

function markSorted(index) {
    let bars = document.getElementsByClassName("bar");
    if (bars[index]) {
        bars[index].classList.add("sorted");
        playSortedSound(array[index]);
    }
}

async function finishAnimation() {
    let bars = document.getElementsByClassName("bar");
    for (let i = 0; i < bars.length; i++) {
        markSorted(i);
        await sleep(15);
    }
}

async function startSort(sortFn, complexity) {
    if (isSorting) return;
    isSorting = true;
    sizeSlider.disabled = true;
    allButtons.forEach(b => b.disabled = true);
    complexityDisplay.innerText = complexity;
    descDisplay.innerText = sortDescriptions[sortFn.name] || "Sorting array...";
    
    startTimer();
    await sortFn();
    clearInterval(timerInterval);
    
    await finishAnimation();
    
    isSorting = false;
    sizeSlider.disabled = false;
    allButtons.forEach(b => b.disabled = false);
}

async function swap(i, j) {
    let bars = document.getElementsByClassName("bar");
    [array[i], array[j]] = [array[j], array[i]];
    
    bars[i].style.height = `${array[i]}px`;
    bars[j].style.height = `${array[j]}px`;
    
    playChangeSound(array[i]);
    
    bars[i].classList.remove("sorted");
    bars[j].classList.remove("sorted");
    
    bars[i].style.backgroundColor = "#e74c3c";
    bars[j].style.backgroundColor = "#e74c3c";
    await sleep(DELAY);
    bars[i].style.backgroundColor = "#3498db";
    bars[j].style.backgroundColor = "#3498db";
}

// Sorting Functions (18 Variants)

async function bubbleSort() {
    let n = array.length;
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (array[j] > array[j + 1]) await swap(j, j + 1);
        }
        markSorted(n - i - 1); 
    }
}

async function selectionSort() {
    for (let i = 0; i < array.length; i++) {
        let m = i;
        for (let j = i + 1; j < array.length; j++) if (array[j] < array[m]) m = j;
        await swap(i, m);
        markSorted(i); 
    }
}

async function insertionSort() {
    let bars = document.getElementsByClassName("bar");
    for (let i = 1; i < array.length; i++) {
        let key = array[i];
        let j = i - 1;
        while (j >= 0 && array[j] > key) {
            array[j + 1] = array[j];
            bars[j + 1].style.height = `${array[j + 1]}px`;
            playChangeSound(array[j + 1]);
            j--;
            await sleep(DELAY);
        }
        array[j + 1] = key;
        bars[j + 1].style.height = `${key}px`;
        playChangeSound(key);
    }
}

async function quickSort(l = 0, r = array.length - 1) {
    if (l < r) {
        let p = await partition(l, r);
        markSorted(p); 
        await quickSort(l, p - 1);
        await quickSort(p + 1, r);
    } else if (l === r) markSorted(l);
}

async function partition(l, r) {
    let pVal = array[r], i = l - 1;
    for (let j = l; j < r; j++) if (array[j] < pVal) await swap(++i, j);
    await swap(i + 1, r);
    return i + 1;
}

async function mergeSort(l = 0, r = array.length - 1) {
    if (l >= r) return;
    const m = Math.floor((l + r) / 2);
    await mergeSort(l, m);
    await mergeSort(m + 1, r);
    await merge(l, m, r);
}

async function merge(l, m, r) {
    let bars = document.getElementsByClassName("bar");
    let left = array.slice(l, m + 1);
    let right = array.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l;
    
    while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) array[k] = left[i++];
        else array[k] = right[j++];
        bars[k].style.height = `${array[k]}px`;
        playChangeSound(array[k]);
        await sleep(DELAY);
        k++;
    }
    while (i < left.length) {
        array[k] = left[i++];
        bars[k].style.height = `${array[k]}px`;
        playChangeSound(array[k]);
        await sleep(DELAY);
        k++;
    }
    while (j < right.length) {
        array[k] = right[j++];
        bars[k].style.height = `${array[k]}px`;
        playChangeSound(array[k]);
        await sleep(DELAY);
        k++;
    }
}

async function shellSort() {
    let bars = document.getElementsByClassName("bar");
    for (let gap = Math.floor(array.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
        for (let i = gap; i < array.length; i++) {
            let temp = array[i];
            let j;
            for (j = i; j >= gap && array[j - gap] > temp; j -= gap) {
                array[j] = array[j - gap];
                bars[j].style.height = `${array[j]}px`;
                playChangeSound(array[j]);
                await sleep(DELAY);
            }
            array[j] = temp;
            bars[j].style.height = `${array[j]}px`;
            playChangeSound(array[j]);
        }
    }
}

async function cocktailSort() {
    let swapped = true;
    let start = 0;
    let end = array.length - 1;
    while (swapped) {
        swapped = false;
        for (let i = start; i < end; ++i) {
            if (array[i] > array[i + 1]) {
                await swap(i, i + 1);
                swapped = true;
            }
        }
        if (!swapped) break;
        markSorted(end);
        swapped = false;
        --end;
        for (let i = end - 1; i >= start; --i) {
            if (array[i] > array[i + 1]) {
                await swap(i, i + 1);
                swapped = true;
            }
        }
        markSorted(start);
        ++start;
    }
}

async function gnomeSort() {
    let i = 0;
    while (i < array.length) {
        if (i == 0 || array[i] >= array[i - 1]) i++;
        else {
            await swap(i, i - 1);
            i--;
        }
    }
}

async function oddEvenSort() {
    let sorted = false;
    while (!sorted) {
        sorted = true;
        for (let i = 1; i < array.length - 1; i += 2) {
            if (array[i] > array[i + 1]) {
                await swap(i, i + 1);
                sorted = false;
            }
        }
        for (let i = 0; i < array.length - 1; i += 2) {
            if (array[i] > array[i + 1]) {
                await swap(i, i + 1);
                sorted = false;
            }
        }
    }
}

async function combSort() {
    let gap = array.length;
    let shrink = 1.3;
    let sorted = false;
    while (!sorted) {
        gap = Math.floor(gap / shrink);
        if (gap <= 1) { gap = 1; sorted = true; }
        for (let i = 0; i + gap < array.length; i++) {
            if (array[i] > array[i + gap]) {
                await swap(i, i + gap);
                sorted = false;
            }
        }
    }
}

async function heapSort() {
    let n = array.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) await heapify(n, i);
    for (let i = n - 1; i > 0; i--) {
        await swap(0, i);
        markSorted(i); 
        await heapify(i, 0);
    }
    markSorted(0);
}

async function heapify(n, i) {
    let largest = i;
    let l = 2 * i + 1;
    let r = 2 * i + 2;
    if (l < n && array[l] > array[largest]) largest = l;
    if (r < n && array[r] > array[largest]) largest = r;
    if (largest != i) {
        await swap(i, largest);
        await heapify(n, largest);
    }
}

async function cycleSort() {
    let bars = document.getElementsByClassName("bar");
    for (let start = 0; start <= array.length - 2; start++) {
        let item = array[start];
        let pos = start;
        for (let i = start + 1; i < array.length; i++) if (array[i] < item) pos++;
        if (pos == start) continue;
        while (item == array[pos]) pos++;
        if (pos != start) {
            let temp = array[pos];
            array[pos] = item;
            item = temp;
            bars[pos].style.height = `${array[pos]}px`;
            playChangeSound(array[pos]);
            await sleep(DELAY);
        }
        while (pos != start) {
            pos = start;
            for (let i = start + 1; i < array.length; i++) if (array[i] < item) pos++;
            while (item == array[pos]) pos++;
            let temp = array[pos];
            array[pos] = item;
            item = temp;
            bars[pos].style.height = `${array[pos]}px`;
            playChangeSound(array[pos]);
            await sleep(DELAY);
        }
        bars[start].style.height = `${item}px`;
        playChangeSound(item);
        array[start] = item;
        markSorted(start);
    }
}

async function bitonicSort() {
    await bitonicRecursive(0, array.length, 1);
}

async function bitonicRecursive(low, cnt, dir) {
    if (cnt > 1) {
        let k = Math.floor(cnt / 2);
        await bitonicRecursive(low, k, 1);
        await bitonicRecursive(low + k, k, 0);
        await bitonicMerge(low, cnt, dir);
    }
}

async function bitonicMerge(low, cnt, dir) {
    if (cnt > 1) {
        let k = Math.floor(cnt / 2);
        for (let i = low; i < low + k; i++) {
            if (dir == (array[i] > array[i + k])) await swap(i, i + k);
        }
        await bitonicMerge(low, k, dir);
        await bitonicMerge(low + k, k, dir);
    }
}

async function pancakeSort() {
    for (let curr = array.length; curr > 1; --curr) {
        let mi = 0;
        for (let i = 0; i < curr; i++) if (array[i] > array[mi]) mi = i;
        if (mi != curr - 1) {
            await flip(mi);
            await flip(curr - 1);
        }
        markSorted(curr - 1); 
    }
    markSorted(0);
}

async function flip(i) {
    let start = 0;
    while (start < i) {
        await swap(start, i);
        start++; i--;
    }
}

async function stoogeSort(l = 0, h = array.length - 1) {
    if (l >= h) return;
    if (array[l] > array[h]) await swap(l, h);
    if (h - l + 1 > 2) {
        let t = Math.floor((h - l + 1) / 3);
        await stoogeSort(l, h - t);
        await stoogeSort(l + t, h);
        await stoogeSort(l, h - t);
    }
}

async function radixSort() {
    let bars = document.getElementsByClassName("bar");
    let max = Math.max(...array);
    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
        let output = new Array(array.length);
        let count = new Array(10).fill(0);
        for (let i = 0; i < array.length; i++) count[Math.floor(array[i] / exp) % 10]++;
        for (let i = 1; i < 10; i++) count[i] += count[i - 1];
        for (let i = array.length - 1; i >= 0; i--) {
            output[count[Math.floor(array[i] / exp) % 10] - 1] = array[i];
            count[Math.floor(array[i] / exp) % 10]--;
        }
        for (let i = 0; i < array.length; i++) {
            array[i] = output[i];
            bars[i].style.height = `${array[i]}px`;
            playChangeSound(array[i]);
            await sleep(DELAY);
        }
    }
}

async function slowSort(i = 0, j = array.length - 1) {
    if (i >= j) return;
    let m = Math.floor((i + j) / 2);
    await slowSort(i, m);
    await slowSort(m + 1, j);
    if (array[j] < array[m]) await swap(j, m);
    await slowSort(i, j - 1);
}

async function bogoSort() {
    while (!isSorted()) {
        for (let i = array.length - 1; i > 0; i--) {
            let j = Math.floor(Math.random() * (i + 1));
            await swap(i, j);
        }
    }
}

function isSorted() {
    for (let i = 0; i < array.length - 1; i++) if (array[i] > array[i + 1]) return false;
    return true;
}
