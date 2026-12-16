function makeRecorder(input) {
  const values = [...input];
  const frames = [];
  let comparisons = 0;
  let writes = 0;
  const record = (type, indices = [], extra = {}) => {
    frames.push({ values: [...values], type, indices, comparisons, writes, ...extra });
  };
  return { values, frames, record, compare: () => { comparisons += 1; }, write: () => { writes += 1; } };
}

export function createSortFrames(input, algorithm) {
  const state = makeRecorder(input);
  const { values, frames, record, compare, write } = state;
  record('start');

  if (algorithm === 'Bubble Sort') {
    for (let end = values.length - 1; end > 0; end -= 1) {
      for (let i = 0; i < end; i += 1) {
        compare();
        record('compare', [i, i + 1]);
        if (values[i] > values[i + 1]) {
          [values[i], values[i + 1]] = [values[i + 1], values[i]];
          write();
          record('swap', [i, i + 1]);
        }
      }
      record('sorted', [end]);
    }
  } else if (algorithm === 'Selection Sort') {
    for (let i = 0; i < values.length; i += 1) {
      let minimum = i;
      for (let j = i + 1; j < values.length; j += 1) {
        compare();
        record('compare', [minimum, j]);
        if (values[j] < values[minimum]) minimum = j;
      }
      if (minimum !== i) {
        [values[i], values[minimum]] = [values[minimum], values[i]];
        write();
        record('swap', [i, minimum]);
      }
      record('sorted', [i]);
    }
  } else if (algorithm === 'Insertion Sort') {
    for (let i = 1; i < values.length; i += 1) {
      const current = values[i];
      let j = i - 1;
      while (j >= 0) {
        compare();
        record('compare', [j, j + 1]);
        if (values[j] <= current) break;
        values[j + 1] = values[j];
        write();
        record('write', [j + 1]);
        j -= 1;
      }
      values[j + 1] = current;
      write();
      record('write', [j + 1]);
      record('sorted', Array.from({ length: i + 1 }, (_, index) => index));
    }
  } else if (algorithm === 'Merge Sort') {
    const merge = (start, middle, end) => {
      // Copy both halves so writes into the source array cannot overwrite unread values.
      const left = values.slice(start, middle + 1);
      const right = values.slice(middle + 1, end + 1);
      let i = 0;
      let j = 0;
      let target = start;
      while (i < left.length && j < right.length) {
        compare();
        record('compare', [start + i, middle + 1 + j]);
        if (left[i] <= right[j]) values[target++] = left[i++];
        else values[target++] = right[j++];
        write();
        record('write', [target - 1]);
      }
      while (i < left.length) {
        values[target++] = left[i++];
        write();
        record('write', [target - 1]);
      }
      while (j < right.length) {
        values[target++] = right[j++];
        write();
        record('write', [target - 1]);
      }
      record('sorted', Array.from({ length: end - start + 1 }, (_, offset) => start + offset));
    };
    const divide = (start, end) => {
      if (start >= end) return;
      const middle = Math.floor((start + end) / 2);
      divide(start, middle);
      divide(middle + 1, end);
      merge(start, middle, end);
    };
    divide(0, values.length - 1);
  } else if (algorithm === 'Quick Sort') {
    const partition = (low, high) => {
      const pivot = values[high];
      let boundary = low;
      for (let i = low; i < high; i += 1) {
        compare();
        record('compare', [i, high], { pivot: high });
        if (values[i] < pivot) {
          if (boundary !== i) {
            [values[boundary], values[i]] = [values[i], values[boundary]];
            write();
            record('swap', [boundary, i], { pivot: high });
          }
          boundary += 1;
        }
      }
      [values[boundary], values[high]] = [values[high], values[boundary]];
      write();
      record('swap', [boundary, high]);
      record('sorted', [boundary]);
      return boundary;
    };
    const quick = (low, high) => {
      if (low >= high) return;
      const pivotIndex = partition(low, high);
      quick(low, pivotIndex - 1);
      quick(pivotIndex + 1, high);
    };
    quick(0, values.length - 1);
  } else if (algorithm === 'Heap Sort') {
    const heapify = (length, root) => {
      let largest = root;
      const left = root * 2 + 1;
      const right = left + 1;
      if (left < length) {
        compare();
        record('compare', [largest, left]);
        if (values[left] > values[largest]) largest = left;
      }
      if (right < length) {
        compare();
        record('compare', [largest, right]);
        if (values[right] > values[largest]) largest = right;
      }
      if (largest !== root) {
        [values[root], values[largest]] = [values[largest], values[root]];
        write();
        record('swap', [root, largest]);
        heapify(length, largest);
      }
    };
    for (let i = Math.floor(values.length / 2) - 1; i >= 0; i -= 1) heapify(values.length, i);
    for (let end = values.length - 1; end > 0; end -= 1) {
      [values[0], values[end]] = [values[end], values[0]];
      write();
      record('swap', [0, end]);
      record('sorted', [end]);
      heapify(end, 0);
    }
  }

  record('complete', values.map((_, index) => index));
  return { frames, comparisons: state.frames[frames.length - 1].comparisons, writes: state.frames[frames.length - 1].writes };
}

export const SORT_DETAILS = {
  'Bubble Sort': { time: 'O(n²)', space: 'O(1)', description: 'Repeatedly compare adjacent values and swap out-of-order pairs. Each pass moves the largest remaining value to the end.', advantage: 'Stable, in-place, and easy to inspect on very small inputs.', disadvantage: 'Quadratic comparisons make it impractical on larger arrays.' },
  'Selection Sort': { time: 'O(n²)', space: 'O(1)', description: 'Select the smallest value in the unsorted suffix and place it at the next sorted position.', advantage: 'In-place and performs at most n − 1 swaps.', disadvantage: 'Still makes O(n²) comparisons, even on an already sorted array.' },
  'Insertion Sort': { time: 'O(n²)', space: 'O(1)', description: 'Grow a sorted prefix by shifting larger values right and inserting the next item into its correct position.', advantage: 'Stable and fast on small or nearly sorted arrays.', disadvantage: 'Many shifts make reverse-ordered large inputs quadratic.' },
  'Merge Sort': { time: 'O(n log n)', space: 'O(n)', description: 'Divide the array into halves, sort each half recursively, then merge the sorted halves.', advantage: 'Stable O(n log n) time, even in the worst case.', disadvantage: 'Merging requires O(n) auxiliary memory.' },
  'Quick Sort': { time: 'O(n log n) avg · O(n²) worst', space: 'O(log n) avg', description: 'Partition around a pivot so smaller values go left and larger values go right, then sort each side.', advantage: 'Fast average-case performance with in-place partitioning.', disadvantage: 'Poor pivots can cause O(n²) work and deep recursion.' },
  'Heap Sort': { time: 'O(n log n)', space: 'O(1)', description: 'Build a max heap, then repeatedly move its root maximum to the sorted suffix.', advantage: 'In-place with guaranteed O(n log n) worst-case time.', disadvantage: 'Not stable; heap operations often have less locality than merge sort.' },
};
