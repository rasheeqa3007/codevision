import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Check, ChevronRight, CircleCheck, CircleX, RotateCcw, Target } from 'lucide-react';
import { PageHeading } from '../components/Shared.jsx';

const questionBank = {
  Stack: [
    { question: 'A stack currently contains [4, 9, 12] from bottom to top. What does pop() return?', choices: ['4', '9', '12', 'Nothing'], answer: 2, explanation: 'A stack is LIFO: the most recently pushed value, 12, is at the top.' },
    { question: 'What is the time complexity of pushing onto a stack?', choices: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'], answer: 2, explanation: 'A push adds the item at the top without traversing other elements.' },
  ],
  Queue: [
    { question: 'A queue receives A, then B, then C. Which item leaves first?', choices: ['A', 'B', 'C', 'The newest item'], answer: 0, explanation: 'Queues are FIFO: A arrived first, so it leaves first.' },
    { question: 'In a circular queue of capacity 8, what is the next slot after index 7?', choices: ['8', '1', '0', 'It is full'], answer: 2, explanation: 'Circular queues wrap using modulo: (7 + 1) % 8 = 0.' },
  ],
  'Linked List': [
    { question: 'What does the next pointer of the final node in a singly linked list contain?', choices: ['The head', 'The previous node', 'NULL', 'The list length'], answer: 2, explanation: 'The tail node has no successor, so its next pointer is NULL.' },
    { question: 'What is the worst-case time to search for a value in a singly linked list?', choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 2, explanation: 'Without random access, we may need to inspect every node.' },
  ],
  'Binary Search Tree': [
    { question: 'In a BST, where does a value smaller than the current node belong?', choices: ['Right subtree', 'Left subtree', 'At the root', 'It is discarded'], answer: 1, explanation: 'Values smaller than a node are stored in its left subtree.' },
    { question: 'What order does an inorder traversal of a BST produce?', choices: ['Reverse insertion order', 'Sorted ascending values', 'Level by level', 'Root before children'], answer: 1, explanation: 'Inorder visits left, node, right, producing sorted ascending values in a BST.' },
  ],
  'Sorting Algorithms': [
    { question: 'Which algorithm repeatedly chooses a pivot and partitions the array?', choices: ['Merge Sort', 'Insertion Sort', 'Quick Sort', 'Heap Sort'], answer: 2, explanation: 'Quick Sort partitions values around a pivot, then sorts the partitions.' },
    { question: 'Which algorithm has guaranteed O(n log n) time and needs O(n) auxiliary space?', choices: ['Merge Sort', 'Bubble Sort', 'Selection Sort', 'Insertion Sort'], answer: 0, explanation: 'Merge Sort divides and merges in O(n log n), using extra storage while merging.' },
  ],
};

function Quiz({ scores, onSave }) {
  const [topic, setTopic] = useState('Stack');
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [complete, setComplete] = useState(false);
  const question = questionBank[topic][index];
  const choose = (selected) => {
    if (choice !== null) return;
    setChoice(selected);
    if (selected === question.answer) setCorrect((value) => value + 1);
  };
  const next = () => {
    if (index + 1 < questionBank[topic].length) {
      setIndex((value) => value + 1);
      setChoice(null);
      return;
    }
    const finalScore = correct + (choice === question.answer ? 1 : 0);
    onSave(topic, finalScore, questionBank[topic].length);
    setComplete(true);
  };
  const restart = (nextTopic = topic) => { setTopic(nextTopic); setIndex(0); setChoice(null); setCorrect(0); setComplete(false); };
  return <section className="panel quiz-panel"><div className="quiz-header"><div><div className="eyebrow">KNOWLEDGE CHECK</div><h2>Make it stick.</h2><p>Two quick questions to check your understanding.</p></div><div className="quiz-award"><Award size={20} /><span>QUIZ MODE</span></div></div>
    <div className="quiz-topic-row"><label htmlFor="quiz-topic">TOPIC</label><select id="quiz-topic" value={topic} onChange={(e) => restart(e.target.value)}>{Object.keys(questionBank).map((name) => <option key={name}>{name}</option>)}</select>{scores[topic] && <span className="best-score">Best: {scores[topic].score}/{scores[topic].total}</span>}</div>
    {!complete ? <div className="quiz-body"><div className="question-count">QUESTION {index + 1} <span>/ {questionBank[topic].length}</span><div className="quiz-progress-track"><i style={{ width: `${((index + 1) / questionBank[topic].length) * 100}%` }} /></div></div><h3>{question.question}</h3><div className="answer-list">{question.choices.map((answer, answerIndex) => {
      const selected = choice === answerIndex;
      const isAnswer = question.answer === answerIndex;
      return <button key={answer} onClick={() => choose(answerIndex)} className={`answer-option ${choice !== null && isAnswer ? 'answer-correct' : ''} ${selected && !isAnswer ? 'answer-wrong' : ''} ${selected ? 'answer-selected' : ''}`}><span className="answer-letter">{String.fromCharCode(65 + answerIndex)}</span>{answer}{choice !== null && isAnswer && <CircleCheck size={17} />}{selected && !isAnswer && <CircleX size={17} />}</button>;
    })}</div>{choice !== null && <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`answer-feedback ${choice === question.answer ? 'feedback-right' : 'feedback-wrong'}`}><b>{choice === question.answer ? 'Exactly right.' : 'Not quite — here’s why:'}</b><span>{question.explanation}</span></motion.div>}<button className="primary-btn quiz-next" disabled={choice === null} onClick={next}>{index + 1 === questionBank[topic].length ? 'Finish quiz' : 'Next question'} <ArrowRight size={15} /></button></div> : <div className="quiz-complete"><div className="complete-icon"><Award size={30} /></div><h3>Nice work.</h3><p>You scored <b>{scores[topic]?.score ?? correct}</b> out of {questionBank[topic].length} on {topic}.</p><button className="secondary-btn" onClick={() => restart()}><RotateCcw size={14} /> Try again</button></div>}
  </section>;
}

export default function Learning({ progress, explored, scores, onSaveQuiz, onNavigate }) {
  const topics = ['Stack', 'Queue', 'Linked List', 'Binary Search Tree', 'Sorting Algorithms'];
  return <div className="page-content learning-page"><PageHeading eyebrow="YOUR LEARNING JOURNEY" title="Learning progress" description="A little progress every day adds up to a lot of understanding." />
    <div className="progress-overview"><div className="progress-ring" style={{ '--progress': `${progress * 3.6}deg` }}><div><b>{progress}%</b><span>COMPLETE</span></div></div><div className="progress-copy"><div className="eyebrow">YOUR VISUAL LAB JOURNEY</div><h2>{progress === 100 ? 'Every module explored.' : progress > 0 ? 'You’re building momentum.' : 'Your journey starts here.'}</h2><p>Explore each of the five interactive modules. Your progress and quiz results stay saved in this browser.</p><div className="progress-track wide-track"><span style={{ width: `${progress}%` }} /></div><span className="muted-tiny">{explored.length} of 5 modules explored</span></div><div className="progress-stat-tile"><Target size={19} /><b>{Object.keys(scores).length}<small> / 5</small></b><span>quizzes completed</span></div></div>
    <div className="progress-section-head"><div><div className="eyebrow">MODULE CHECKLIST</div><h2>Keep moving forward</h2></div><span className="module-total">{explored.length} / 5 EXPLORED</span></div>
    <div className="progress-topic-list">{topics.map((topic, index) => <motion.div key={topic} className="progress-topic" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}><div className={`topic-check ${explored.includes(topic) ? 'topic-done' : ''}`}>{explored.includes(topic) ? <Check size={15} /> : <span>{String(index + 1).padStart(2, '0')}</span>}</div><div className="topic-info"><b>{topic}</b><span>{explored.includes(topic) ? 'Explored in the visual lab' : 'Ready when you are'}</span></div>{scores[topic] && <span className="score-pill">Quiz {scores[topic].score}/{scores[topic].total}</span>}<button className="topic-open" onClick={() => onNavigate(topic)}>{explored.includes(topic) ? 'Revisit' : 'Explore'} <ChevronRight size={15} /></button></motion.div>)}</div>
    <Quiz scores={scores} onSave={onSaveQuiz} />
  </div>;
}

export { questionBank };
