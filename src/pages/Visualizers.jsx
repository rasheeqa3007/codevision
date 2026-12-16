import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CircleDot, ChevronDown, GitBranch, GitFork, Layers3, Pause, Play, Plus, RotateCcw, SkipForward, Trash2 } from 'lucide-react';
import { MAX_CAPACITY, deleteAt, deleteBst, insertAt, insertBst, maxBst, minBst, reverseList, searchBst, traverseBst } from '../algorithms/structures.js';
import { createSortFrames, SORT_DETAILS } from '../algorithms/sorting.js';
import { CodePanel, ComplexityPanel, OperationNotice, PageHeading } from '../components/Shared.jsx';

const descriptions = {
  Stack: { eyebrow: 'LINEAR DATA STRUCTURE', description: 'A collection that follows Last In, First Out — the newest item is always the first one out.', definition: 'A stack restricts access to one end, called the top. Think of a stack of plates: you add and remove from the top.', advantages: 'Predictable O(1) top operations make stack behavior simple and efficient.', disadvantages: 'You cannot directly access or remove an item from the middle.', code: `push(value):
  if stack is full → overflow
  add value to top

pop():
  if stack is empty → underflow
  remove and return top

peek(): return top`, applications: 'undo history, function calls, browser back navigation', entries: [['Push', 'O(1)'], ['Pop', 'O(1)'], ['Peek', 'O(1)'], ['Space', 'O(n)']], facts: ['LIFO: Last In, First Out', 'All operations happen at the top', 'This visualizer is bounded to 8 items'] },
  Queue: { eyebrow: 'LINEAR DATA STRUCTURE', description: 'A circular queue where the first item added is the first item served.', definition: 'A queue follows First In, First Out. A circular buffer reuses freed slots by wrapping its tail back to index zero.', advantages: 'Fair FIFO processing with O(1) operations and reusable buffer slots.', disadvantages: 'This bounded buffer must handle overflow when every slot is occupied.', code: `enqueue(value):
  if size = capacity → overflow
  tail = (head + size) mod capacity
  buffer[tail] = value
  size += 1

dequeue():
  remove buffer[head]
  head = (head + 1) mod capacity`, applications: 'task scheduling, print queues, streaming buffers', entries: [['Enqueue', 'O(1)'], ['Dequeue', 'O(1)'], ['Front / Rear', 'O(1)'], ['Space', 'O(n)']], facts: ['FIFO: First In, First Out', 'Head and tail wrap around the buffer', 'Bounded circular buffer with 8 slots'] },
  'Linked List': { eyebrow: 'DYNAMIC DATA STRUCTURE', description: 'A chain of nodes where each node points to the next — no contiguous memory required.', definition: 'A singly linked list stores values in nodes. Each node points forward to its successor, and the final pointer is NULL.', advantages: 'Flexible size and O(1) insertion or deletion when a node is already located.', disadvantages: 'Searching and indexed access take O(n); each node also stores a pointer.', code: `insert(index, value):
  walk to node before index
  new.next = current.next
  current.next = new

reverse():
  previous = null
  while current exists:
    next = current.next
    current.next = previous
    previous = current
    current = next`, applications: 'music playlists, hash table chains, dynamic memory', entries: [['Insert / Delete at head', 'O(1)'], ['Insert / Delete at index', 'O(n)'], ['Search / Traverse', 'O(n)'], ['Space', 'O(n)']], facts: ['Nodes are connected by next pointers', 'Head is the first node; tail points to NULL', 'Indexed access requires traversal'] },
  'Binary Search Tree': { eyebrow: 'NON-LINEAR DATA STRUCTURE', description: 'An ordered tree that can make lookup feel like asking the right yes-or-no question.', definition: 'Each node has up to two children. Values smaller than a node go left, larger values go right. Equal values are ignored.', advantages: 'Maintains sorted order and supports efficient average-case lookup and updates.', disadvantages: 'Without balancing, a skewed tree can make lookup and updates O(n).', code: `insert(node, value):
  if node is null → create node
  if value < node.value → go left
  if value > node.value → go right
  otherwise → ignore duplicate

inorder(node):
  visit left, node, right`, applications: 'ordered maps, indexing, expression trees', entries: [['Search / Insert / Delete avg', 'O(log n)'], ['Search / Insert / Delete worst', 'O(n)'], ['Traversal', 'O(n)'], ['Space', 'O(n)']], facts: ['Left subtree < node < right subtree', 'Duplicates are ignored', 'Inorder traversal returns sorted values'] },
};

const sortPseudo = {
  'Bubble Sort': `repeat for each pass:
  compare adjacent values
  swap if left > right
  largest remaining value settles at end`,
  'Selection Sort': `for each unsorted position i:
  find smallest value from i onward
  swap it into position i`,
  'Insertion Sort': `for each next value:
  shift larger sorted values right
  insert value in the opening`,
  'Merge Sort': `split array into halves
recursively sort both halves
merge the sorted halves`,
  'Quick Sort': `choose a pivot
partition smaller values before pivot
recursively sort both partitions`,
  'Heap Sort': `build a max heap
move root maximum to the end
restore heap and repeat`,
};

function randomValues(size = 7) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 89) + 10);
}

function parseValues(raw, maximum = 99) {
  const values = raw.split(/[,\s]+/).filter(Boolean).map(Number);
  if (!values.length || values.some((value) => !Number.isInteger(value) || value < -999 || value > maximum)) {
    throw new Error(`Enter whole numbers between -999 and ${maximum}, separated by commas.`);
  }
  if (values.length > 22) throw new Error('Use 22 values or fewer for a clear animation.');
  return values;
}

function useNotice() {
  const [notice, setNotice] = useState(null);
  const timer = useRef(null);
  const show = (type, text) => {
    window.clearTimeout(timer.current);
    setNotice({ type, text });
    timer.current = window.setTimeout(() => setNotice(null), 4200);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [notice, show, () => setNotice(null)];
}

function Workspace({ name, children, info, onReset, notice, advantages, disadvantages }) {
  return <div className="page-content visualizer-page">
    <PageHeading eyebrow={info.eyebrow} title={name} description={info.description} badge={name === 'Sorting Algorithms' ? '6 ALGORITHMS' : undefined} />
    <div className="visualizer-layout"><div className="visualizer-main"><div className="panel visualizer-card"><div className="visualizer-card-top"><div><div className="eyebrow">LIVE VISUALIZATION</div><h2>{name === 'Sorting Algorithms' ? 'Watch the algorithm work' : `Interactive ${name.toLowerCase()}`}</h2></div><button className="reset-ghost" onClick={onReset}><RotateCcw size={14} /> Reset</button></div>{children}<OperationNotice notice={notice} /></div><CodePanel definition={info.definition} pseudocode={info.code} applications={info.applications} advantages={advantages ?? info.advantages} disadvantages={disadvantages ?? info.disadvantages} /></div>
      <aside className="visualizer-aside"><ComplexityPanel entries={info.entries} facts={info.facts} /><section className="panel learning-note"><span className="note-icon"><CircleDot size={16} /></span><div><h3>Learning tip</h3><p>{name === 'Stack' ? 'Try pushing three values, then pop once. Which value comes out first?' : name === 'Queue' ? 'Enqueue a few values, then dequeue. Watch how the front moves through the circular buffer.' : name === 'Linked List' ? 'Reverse the list, then traverse it again. Notice how every link changes direction.' : name === 'Binary Search Tree' ? 'Insert values in sorted order to see why an unbalanced tree can degrade to O(n).' : 'Pause at any time to inspect the exact array state after a comparison or write.'}</p></div></section><div className="aside-mini"><span className="aside-spark">✦</span><div><b>Learn at your pace</b><span>Every step is yours to control.</span></div></div></aside></div>
  </div>;
}

export function StackVisualizer() {
  const [items, setItems] = useState([]);
  const [input, setInput] = useState('');
  const [highlight, setHighlight] = useState(null);
  const [notice, show, clearNotice] = useNotice();
  const reset = () => { setItems([]); setHighlight(null); clearNotice(); setInput(''); };
  const push = () => {
    const value = Number(input);
    if (input.trim() === '' || !Number.isFinite(value)) return show('error', 'Enter a valid number to push.');
    if (items.length >= MAX_CAPACITY) return show('error', `Overflow — stack capacity is ${MAX_CAPACITY}.`);
    setItems((current) => [...current, value]);
    setHighlight(value);
    show('success', `${value} pushed onto the stack.`);
    setInput('');
  };
  const pop = () => {
    if (!items.length) return show('error', 'Underflow — there is nothing to pop.');
    const value = items[items.length - 1];
    setItems((current) => current.slice(0, -1));
    setHighlight(null);
    show('success', `${value} popped from the stack.`);
  };
  const run = (action) => {
    if (action === 'Peek') return items.length ? show('success', `Top element is ${items[items.length - 1]}.`) : show('error', 'The stack is empty — there is no top element.');
    if (action === 'Empty?') return show('success', items.length ? 'No — the stack contains elements.' : 'Yes — the stack is empty.');
    if (action === 'Size') return show('success', `Stack size: ${items.length} of ${MAX_CAPACITY}.`);
    if (action === 'Clear') { setItems([]); setHighlight(null); return show('success', 'Stack cleared.'); }
    if (action === 'Pop') pop();
  };
  const info = descriptions.Stack;
  return <Workspace name="Stack" info={info} onReset={reset} notice={notice}><div className="operation-toolbar"><div className="input-combo"><input aria-label="Value to push" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && push()} placeholder="Enter a value…" /><button className="primary-btn compact" onClick={push}><Plus size={15} /> Push</button></div><div className="toolbar-actions">{['Pop', 'Peek', 'Empty?', 'Size', 'Clear'].map((action) => <button key={action} className="soft-btn" onClick={() => run(action)}>{action === 'Clear' && <Trash2 size={13} />}{action}</button>)}</div></div>
    <div className="visual-stat-row"><span><span className="stat-dot" /> TOP → <b>{items.length ? items[items.length - 1] : '—'}</b></span><span>SIZE <b>{items.length}</b><i>/ {MAX_CAPACITY}</i></span><span>POLICY <b>LIFO</b></span></div>
    <div className="stack-stage"><div className="stack-measure"><span>TOP</span><i /><span>BASE</span></div><div className="stack-vessel"><div className="stack-items"><AnimatePresence initial={false}>{items.map((value, index) => <motion.div key={`${index}-${value}`} layout initial={{ opacity: 0, y: -18, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 30 }} className={`stack-block ${index === items.length - 1 ? 'stack-top' : ''} ${highlight === value && index === items.length - 1 ? 'newly-added' : ''}`}><span className="stack-index">{String(index).padStart(2, '0')}</span><b>{value}</b>{index === items.length - 1 && <span className="top-chip">TOP</span>}</motion.div>)}</AnimatePresence>
      {!items.length && <div className="empty-placeholder"><div className="empty-stack-icon"><Layers3 size={24} /></div><b>Your stack is empty</b><span>Push a value to add the first element</span></div>}
    </div></div></div>
  </Workspace>;
}

export function QueueVisualizer() {
  const [buffer, setBuffer] = useState(Array(MAX_CAPACITY).fill(null));
  const [head, setHead] = useState(0);
  const [size, setSize] = useState(0);
  const [input, setInput] = useState('');
  const [notice, show, clearNotice] = useNotice();
  const tail = (head + size) % MAX_CAPACITY;
  const enqueue = () => {
    const value = Number(input);
    if (input.trim() === '' || !Number.isFinite(value)) return show('error', 'Enter a valid number to enqueue.');
    if (size === MAX_CAPACITY) return show('error', `Overflow — queue capacity is ${MAX_CAPACITY}.`);
    // The logical tail wraps to the first free slot when it reaches capacity.
    const slot = tail;
    setBuffer((current) => { const next = [...current]; next[slot] = value; return next; });
    setSize((current) => current + 1);
    show('success', `${value} enqueued at buffer slot ${slot}.`);
    setInput('');
  };
  const dequeue = () => {
    if (!size) return show('error', 'Underflow — the queue is empty.');
    const value = buffer[head];
    setBuffer((current) => { const next = [...current]; next[head] = null; return next; });
    setHead((current) => (current + 1) % MAX_CAPACITY);
    setSize((current) => current - 1);
    show('success', `${value} dequeued from the front.`);
  };
  const action = (name) => {
    if (name === 'Dequeue') return dequeue();
    if (name === 'Front') return size ? show('success', `Front element: ${buffer[head]}.`) : show('error', 'The queue is empty — no front element.');
    if (name === 'Rear') return size ? show('success', `Rear element: ${buffer[(head + size - 1) % MAX_CAPACITY]}.`) : show('error', 'The queue is empty — no rear element.');
    if (name === 'Empty?') return show('success', size ? 'No — the queue contains elements.' : 'Yes — the queue is empty.');
    if (name === 'Clear') { setBuffer(Array(MAX_CAPACITY).fill(null)); setHead(0); setSize(0); return show('success', 'Queue cleared and buffer reset.'); }
  };
  const reset = () => { setBuffer(Array(MAX_CAPACITY).fill(null)); setHead(0); setSize(0); setInput(''); clearNotice(); };
  const info = descriptions.Queue;
  return <Workspace name="Queue" info={info} onReset={reset} notice={notice}><div className="operation-toolbar"><div className="input-combo"><input aria-label="Value to enqueue" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && enqueue()} placeholder="Enter a value…" /><button className="primary-btn compact" onClick={enqueue}><Plus size={15} /> Enqueue</button></div><div className="toolbar-actions">{['Dequeue', 'Front', 'Rear', 'Empty?', 'Clear'].map((name) => <button key={name} className="soft-btn" onClick={() => action(name)}>{name === 'Clear' && <Trash2 size={13} />}{name}</button>)}</div></div>
    <div className="visual-stat-row"><span>FRONT <b>{size ? buffer[head] : '—'}</b></span><span>REAR <b>{size ? buffer[(head + size - 1) % MAX_CAPACITY] : '—'}</b></span><span>SIZE <b>{size}</b><i>/ {MAX_CAPACITY}</i></span></div>
    <div className="queue-stage"><div className="queue-flow-label"><span>DEQUEUE ← FRONT</span><ArrowRight size={16} /><span>REAR → ENQUEUE</span></div><div className="queue-slots">{buffer.map((value, index) => { const occupied = value !== null; const isHead = occupied && index === head; const isTail = occupied && index === (head + size - 1) % MAX_CAPACITY; return <motion.div layout key={index} className={`queue-slot ${occupied ? 'occupied' : ''} ${isHead ? 'queue-front' : ''} ${isTail ? 'queue-rear' : ''}`}><span className="slot-index">{index}</span>{occupied ? <><AnimatePresence initial={false}><motion.b key={value} initial={{ opacity: 0, scale: 0.75 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.75 }}>{value}</motion.b></AnimatePresence>{isHead && <span className="slot-tag front-tag">FRONT</span>}{isTail && <span className="slot-tag rear-tag">REAR</span>}</> : <span className="slot-empty">·</span>}</motion.div>; })}</div><div className="queue-ring-info"><span>HEAD POINTER <b>{head}</b></span><span>TAIL POINTER <b>{tail}</b> <i>(next insert)</i></span><span>BUFFER SIZE <b>{MAX_CAPACITY}</b></span></div></div>
  </Workspace>;
}

export function LinkedListVisualizer() {
  const [list, setList] = useState([]);
  const [valueInput, setValueInput] = useState('');
  const [positionInput, setPositionInput] = useState('0');
  const [highlight, setHighlight] = useState([]);
  const [notice, show, clearNotice] = useNotice();
  const readValue = () => { if (valueInput.trim() === '' || !Number.isFinite(Number(valueInput))) throw new Error('Enter a valid number.'); return Number(valueInput); };
  const act = (operation) => {
    try {
      if (operation === 'Insert head' || operation === 'Insert tail' || operation === 'Insert at position') {
        if (list.length >= 12) throw new Error('The visualizer is limited to 12 nodes.');
        const value = readValue();
        if (operation === 'Insert at position' && positionInput.trim() === '') throw new Error('Enter a list position.');
        const position = operation === 'Insert head' ? 0 : operation === 'Insert tail' ? list.length : Number(positionInput);
        const next = insertAt(list, value, position);
        setList(next); setHighlight([position]); setValueInput('');
        show('success', `${value} inserted at position ${position}.`);
      } else if (operation.startsWith('Delete')) {
        if (operation === 'Delete at position' && positionInput.trim() === '') throw new Error('Enter a list position.');
        const position = operation === 'Delete head' ? 0 : operation === 'Delete tail' ? list.length - 1 : Number(positionInput);
        const result = deleteAt(list, position);
        setList(result.list); setHighlight([]); show('success', `${result.removed} deleted from position ${position}.`);
      } else if (operation === 'Search') {
        const value = readValue();
        const index = list.indexOf(value);
        if (index < 0) { setHighlight([]); show('error', `${value} is not in this list.`); }
        else { setHighlight(Array.from({ length: index + 1 }, (_, step) => step)); show('success', `Found ${value} at index ${index} after ${index + 1} node${index ? 's' : ''}.`); }
      } else if (operation === 'Traverse') {
        if (!list.length) throw new Error('The list is empty.');
        setHighlight(list.map((_, index) => index)); show('success', `Traversal: ${list.join(' → ')} → NULL`);
      } else if (operation === 'Reverse') {
        if (!list.length) throw new Error('The list is empty.');
        setList(reverseList(list)); setHighlight([]); show('success', 'List reversed. The head and tail have switched.');
      }
    } catch (error) { show('error', error.message); }
  };
  const reset = () => { setList([]); setHighlight([]); setValueInput(''); setPositionInput('0'); clearNotice(); };
  const info = descriptions['Linked List'];
  return <Workspace name="Linked List" info={info} onReset={reset} notice={notice}><div className="operation-toolbar"><div className="input-combo"><input aria-label="Node value" value={valueInput} onChange={(e) => setValueInput(e.target.value)} placeholder="Node value…" /><input aria-label="List position" className="position-input" type="number" min="0" value={positionInput} onChange={(e) => setPositionInput(e.target.value)} title="Zero-based position" /><button className="primary-btn compact" onClick={() => act('Insert at position')}><Plus size={15} /> Insert</button></div><div className="toolbar-actions">{['Insert head', 'Insert tail', 'Delete head', 'Delete tail', 'Delete at position', 'Search', 'Traverse', 'Reverse'].map((name) => <button key={name} className={`soft-btn ${['Search', 'Traverse', 'Reverse'].includes(name) ? 'optional-action' : ''}`} onClick={() => act(name)}>{name}</button>)}</div></div>
    <div className="visual-stat-row"><span>HEAD <b>{list.length ? list[0] : 'NULL'}</b></span><span>NODES <b>{list.length}</b></span><span>TAIL → <b>NULL</b></span></div>
    <div className="list-stage"><div className="list-row"><AnimatePresence initial={false}>{list.map((value, index) => <motion.div layout key={`${index}-${value}`} initial={{ opacity: 0, scale: 0.8, x: -18 }} animate={{ opacity: 1, scale: 1, x: 0 }} exit={{ opacity: 0, scale: 0.75 }} className="list-node-group"><div className={`list-node ${highlight.includes(index) ? 'node-highlight' : ''}`}><span className="node-position">{index}</span><b>{value}</b><small>{index === 0 ? 'HEAD' : index === list.length - 1 ? 'TAIL' : 'NODE'}</small></div>{index < list.length - 1 && <ArrowRight className="list-arrow" size={19} />}</motion.div>)}</AnimatePresence>{list.length > 0 && <span className="null-label">NULL</span>}</div>{!list.length && <div className="empty-inline"><GitBranch size={21} /><span>Insert a node to build your list</span><b>HEAD → NULL</b></div>}</div><div className="legend-row"><span><i className="legend-dot head-dot" /> Head</span><span><i className="legend-dot active-dot" /> Visited node</span><span><i className="legend-dot" /> Next pointer</span></div>
  </Workspace>;
}

function TreeNode({ node, path }) {
  if (!node) return <div className="tree-empty-child"><span>NULL</span></div>;
  return <div className="tree-node-wrap"><motion.div layout className={`tree-circle ${path.includes(node.value) ? 'tree-highlight' : ''}`} initial={{ scale: 0.6 }} animate={{ scale: 1 }}><b>{node.value}</b></motion.div><div className="tree-children"><div className="tree-child"><span className="child-label">L</span><TreeNode node={node.left} path={path} /></div><div className="tree-child"><span className="child-label">R</span><TreeNode node={node.right} path={path} /></div></div></div>;
}

export function BSTVisualizer() {
  const [root, setRoot] = useState(null);
  const [input, setInput] = useState('');
  const [path, setPath] = useState([]);
  const [notice, show, clearNotice] = useNotice();
  const value = () => {
    const raw = input.trim();
    const parsed = Number(raw);
    if (!/^-?\d+$/.test(raw) || !Number.isSafeInteger(parsed)) throw new Error('Enter one whole number for this operation.');
    return parsed;
  };
  const act = (name) => {
    try {
      if (name === 'Insert') {
        const values = parseBstValues(input);
        const uniqueValues = Array.from(new Set(values));
        const valuesToInsert = uniqueValues.filter((nextValue) => !searchBst(root, nextValue).found);
        const duplicates = uniqueValues.filter((nextValue) => searchBst(root, nextValue).found || values.indexOf(nextValue) !== values.lastIndexOf(nextValue));
        if (countNodes(root) + valuesToInsert.length > 15) throw new Error('Tree visualizer is limited to 15 nodes. No values were inserted.');
        const nextRoot = valuesToInsert.reduce((tree, nextValue) => insertBst(tree, nextValue), root);
        setRoot(nextRoot); setPath(valuesToInsert.length ? valuesToInsert : uniqueValues); setInput('');
        if (!valuesToInsert.length) {
          show('error', `${uniqueValues.join(', ')} ${uniqueValues.length === 1 ? 'is' : 'are'} already in the tree; duplicates are ignored.`);
        } else {
          const label = valuesToInsert.length === 1 ? 'value' : 'values';
          const duplicateNote = duplicates.length ? ` Duplicates ignored: ${duplicates.join(', ')}.` : '';
          show('success', `${valuesToInsert.join(', ')} inserted (${valuesToInsert.length} ${label}) while preserving BST ordering.${duplicateNote}`);
        }
      } else if (name === 'Delete') {
        const nextValue = value();
        if (!searchBst(root, nextValue).found) throw new Error(`${nextValue} was not found in the tree.`);
        setRoot(deleteBst(root, nextValue)); setPath([]); show('success', `${nextValue} deleted from the tree.`);
      } else if (name === 'Search') {
        const result = searchBst(root, value()); setPath(result.path);
        show(result.found ? 'success' : 'error', result.found ? `Found ${input} along path ${result.path.join(' → ')}.` : `${input} was not found. Checked ${result.path.length} node${result.path.length === 1 ? '' : 's'}.`);
      } else if (name.endsWith('order')) {
        const traversal = traverseBst(root, name);
        if (!traversal.length) throw new Error('The tree is empty.');
        setPath(traversal); show('success', `${name}: ${traversal.join(' → ')}`);
      } else {
        const result = name === 'Minimum' ? minBst(root) : maxBst(root);
        if (result === null) throw new Error('The tree is empty.');
        setPath([result]); show('success', `${name} value: ${result}.`);
      }
    } catch (error) { show('error', error.message); }
  };
  const reset = () => { setRoot(null); setPath([]); setInput(''); clearNotice(); };
  const info = descriptions['Binary Search Tree'];
  return <Workspace name="Binary Search Tree" info={info} onReset={reset} notice={notice}><div className="operation-toolbar"><div className="input-combo"><input aria-label="BST node values" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && act('Insert')} placeholder="e.g. 5, 7, 9" /><button className="primary-btn compact" onClick={() => act('Insert')}><Plus size={15} /> Insert</button></div><div className="toolbar-actions">{['Search', 'Delete', 'Inorder', 'Preorder', 'Postorder', 'Level order', 'Minimum', 'Maximum'].map((name) => <button key={name} className="soft-btn" onClick={() => act(name)}>{name}</button>)}</div></div><div className="input-hint">Insert comma-separated whole numbers. Search and Delete take one number.</div>
    <div className="visual-stat-row"><span>ROOT <b>{root ? root.value : 'NULL'}</b></span><span>NODES <b>{countNodes(root)}</b></span><span>RULE <b>LEFT &lt; ROOT &lt; RIGHT</b></span></div>
    <div className="tree-stage">{root ? <div className="tree-canvas"><TreeNode node={root} path={path} /></div> : <div className="empty-tree"><GitFork size={28} /><b>No tree yet</b><span>Insert a value to create the root node</span></div>}</div><div className="legend-row"><span><i className="legend-dot active-dot" /> Current path / traversal</span><span><i className="legend-dot" /> Left child &lt; parent &lt; right child</span><span className="tree-policy">Duplicates are ignored</span></div>
  </Workspace>;
}

function parseBstValues(raw) {
  const parts = raw.split(',').map((part) => part.trim());
  if (!raw.trim() || parts.some((part) => !/^-?\d+$/.test(part))) {
    throw new Error('Enter whole numbers separated by commas.');
  }
  const values = parts.map(Number);
  if (values.some((value) => !Number.isSafeInteger(value))) {
    throw new Error('Use whole numbers within the safe integer range.');
  }
  return values;
}

function countNodes(node) {
  return node ? 1 + countNodes(node.left) + countNodes(node.right) : 0;
}

export function SortingVisualizer() {
  const [algorithm, setAlgorithm] = useState('Bubble Sort');
  const [values, setValues] = useState(() => randomValues(12));
  const [custom, setCustom] = useState('');
  const [frameIndex, setFrameIndex] = useState(-1);
  const [computeTime, setComputeTime] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(280);
  const [notice, show, clearNotice] = useNotice();
  const pausedRef = useRef(false);
  const stopRef = useRef(false);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const framesRef = useRef([]);
  const activeFrame = frameIndex >= 0 ? framesRef.current[frameIndex] : null;
  const visibleValues = activeFrame?.values ?? values;
  const details = SORT_DETAILS[algorithm];
  useEffect(() => () => { stopRef.current = true; }, []);
  const reset = () => { stopRef.current = true; pausedRef.current = false; setIsPlaying(false); setIsPaused(false); setFrameIndex(-1); setComputeTime(null); clearNotice(); };
  const generate = () => { reset(); setValues(randomValues(12)); show('success', 'A new random array is ready.'); };
  const applyCustom = () => {
    try { const next = parseValues(custom, 999); reset(); setValues(next); setCustom(''); show('success', `${next.length} custom values loaded.`); }
    catch (error) { show('error', error.message); }
  };
  const play = async () => {
    if (isPlaying && isPaused) { pausedRef.current = false; setIsPaused(false); return; }
    if (isPlaying) return;
    const start = performance.now();
    const result = createSortFrames(values, algorithm);
    const elapsed = performance.now() - start;
    setComputeTime(elapsed);
    framesRef.current = result.frames;
    stopRef.current = false;
    pausedRef.current = false;
    setIsPlaying(true);
    setIsPaused(false);
    setFrameIndex(-1);
    show('success', `${algorithm} started · ${result.comparisons} comparisons and ${result.writes} writes in the run.`);
    for (let index = 0; index < result.frames.length; index += 1) {
      while (pausedRef.current && !stopRef.current) await new Promise((resolve) => window.setTimeout(resolve, 80));
      if (stopRef.current) break;
      setFrameIndex(index);
      await new Promise((resolve) => window.setTimeout(resolve, speedRef.current));
    }
    if (!stopRef.current) {
      setIsPlaying(false);
      setIsPaused(false);
      show('success', `Sorted with ${result.comparisons} comparisons and ${result.writes} writes · computed in ${elapsed.toFixed(2)} ms.`);
    }
  };
  const pause = () => { pausedRef.current = true; setIsPaused(true); };
  const sortedIndices = useMemo(() => {
    const sorted = new Set();
    framesRef.current.slice(0, frameIndex + 1).forEach((frame) => {
      if (frame.type === 'sorted' || frame.type === 'complete') frame.indices.forEach((index) => sorted.add(index));
    });
    return sorted;
  }, [activeFrame, frameIndex]);
  const info = { eyebrow: 'ALGORITHM PLAYGROUND', description: 'Compare six sorting strategies, one visible operation at a time.', definition: details.description, code: sortPseudo[algorithm], applications: 'ranking, data cleanup, search preparation', entries: [['Time', details.time], ['Space', details.space], ['Comparisons', activeFrame?.comparisons ?? 0], ['Writes / swaps', activeFrame?.writes ?? 0], ['Compute time', computeTime === null ? '—' : `${computeTime.toFixed(2)} ms`]], facts: ['The bars show the current array state', 'Pause to inspect each comparison or write', 'Array size is capped at 22 for clear playback'] };
  const advantages = details.advantage;
  const disadvantages = details.disadvantage;
  return <Workspace name="Sorting Algorithms" info={info} advantages={advantages} disadvantages={disadvantages} onReset={reset} notice={notice}><div className="sort-controls"><label className="algorithm-select"><span>ALGORITHM</span><select value={algorithm} disabled={isPlaying} onChange={(e) => { setAlgorithm(e.target.value); setFrameIndex(-1); }} aria-label="Select sorting algorithm">{Object.keys(SORT_DETAILS).map((name) => <option key={name}>{name}</option>)}</select><ChevronDown size={14} /></label><div className="custom-array"><input aria-label="Custom array" value={custom} disabled={isPlaying} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && applyCustom()} placeholder="Custom values: 8, 3, 5…" /><button className="soft-btn" disabled={isPlaying} onClick={applyCustom}>Apply</button></div><button className="soft-btn" disabled={isPlaying} onClick={generate}><RotateCcw size={13} /> Randomize</button></div>
    <div className="sort-player"><div className="player-buttons">{!isPlaying ? <button className="primary-btn compact" onClick={play}><Play size={14} fill="currentColor" /> Start sorting</button> : isPaused ? <button className="primary-btn compact" onClick={play}><Play size={14} fill="currentColor" /> Resume</button> : <button className="soft-btn player-pause" onClick={pause}><Pause size={14} /> Pause</button>}<button className="icon-btn step-btn" title="Step one frame" disabled={!isPaused} onClick={() => { const next = Math.min(frameIndex + 1, framesRef.current.length - 1); setFrameIndex(next); if (next === framesRef.current.length - 1) { stopRef.current = true; setIsPlaying(false); setIsPaused(false); } }}><SkipForward size={15} /></button><span className="play-state">{isPlaying ? isPaused ? 'PAUSED' : 'ANIMATING' : activeFrame?.type === 'complete' ? 'SORTED' : 'READY'}</span></div><label className="speed-control"><span>SPEED</span><input type="range" min="35" max="650" step="5" value={685 - speed} onChange={(e) => setSpeed(685 - Number(e.target.value))} /><b>{speed <= 100 ? 'Fast' : speed >= 500 ? 'Slow' : 'Normal'}</b></label></div>
    <div className="sort-stage"><div className="sort-stage-top"><span>ARRAY STATE <b>{visibleValues.length} ITEMS</b></span><span>STEP <b>{Math.max(frameIndex + 1, 0)}</b><i> / {framesRef.current.length || '—'}</i></span></div><div className="bars-area">{visibleValues.map((value, index) => { const current = activeFrame?.indices?.includes(index); const isPivot = activeFrame?.pivot === index; const isSorted = sortedIndices.has(index); return <motion.div layout key={index} className="bar-col" style={{ height: `${Math.max(14, (value / Math.max(...visibleValues, 1)) * 100)}%` }}><div className={`sort-bar ${current ? activeFrame.type === 'swap' ? 'bar-swap' : 'bar-compare' : ''} ${isPivot ? 'bar-pivot' : ''} ${isSorted ? 'bar-sorted' : ''}`}><span>{value}</span></div><small>{index}</small></motion.div>; })}</div><div className="sort-legend"><span><i className="legend-dot compare-dot" /> Comparing</span><span><i className="legend-dot swap-dot" /> Swap / write</span><span><i className="legend-dot sorted-dot" /> Sorted</span><span><i className="legend-dot pivot-dot" /> Pivot</span></div></div>
    <div className="sort-metrics"><div><span>COMPARISONS</span><b>{activeFrame?.comparisons ?? 0}</b></div><div><span>WRITES / SWAPS</span><b>{activeFrame?.writes ?? 0}</b></div><div><span>ALGORITHM</span><b>{details.time}</b></div><div><span>EXTRA SPACE</span><b>{details.space}</b></div><div><span>COMPUTE TIME</span><b>{computeTime === null ? '—' : `${computeTime.toFixed(2)} ms`}</b></div></div>
  </Workspace>;
}

export function VisualizerFor({ section }) {
  if (section === 'Stack') return <StackVisualizer />;
  if (section === 'Queue') return <QueueVisualizer />;
  if (section === 'Linked List') return <LinkedListVisualizer />;
  if (section === 'Binary Search Tree') return <BSTVisualizer />;
  return <SortingVisualizer />;
}
