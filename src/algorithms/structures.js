export const MAX_CAPACITY = 8;

export function insertAt(list, value, position) {
  if (!Number.isInteger(position) || position < 0 || position > list.length) {
    throw new Error(`Position must be between 0 and ${list.length}.`);
  }
  const next = [...list];
  next.splice(position, 0, value);
  return next;
}

export function deleteAt(list, position) {
  if (!list.length) throw new Error('The list is empty.');
  if (!Number.isInteger(position) || position < 0 || position >= list.length) {
    throw new Error(`Position must be between 0 and ${list.length - 1}.`);
  }
  const next = [...list];
  const [removed] = next.splice(position, 1);
  return { list: next, removed };
}

export function reverseList(list) {
  return [...list].reverse();
}

export function insertBst(root, value) {
  if (!root) return { value, left: null, right: null };
  if (value === root.value) return root;
  if (value < root.value) return { ...root, left: insertBst(root.left, value) };
  return { ...root, right: insertBst(root.right, value) };
}

export function searchBst(root, value, path = []) {
  if (!root) return { found: false, path };
  const nextPath = [...path, root.value];
  if (root.value === value) return { found: true, path: nextPath };
  return searchBst(value < root.value ? root.left : root.right, value, nextPath);
}

export function minBst(root) {
  if (!root) return null;
  let node = root;
  while (node.left) node = node.left;
  return node.value;
}

export function maxBst(root) {
  if (!root) return null;
  let node = root;
  while (node.right) node = node.right;
  return node.value;
}

export function deleteBst(root, value) {
  if (!root) return null;
  if (value < root.value) return { ...root, left: deleteBst(root.left, value) };
  if (value > root.value) return { ...root, right: deleteBst(root.right, value) };
  if (!root.left) return root.right;
  if (!root.right) return root.left;
  const successor = minBst(root.right);
  return { ...root, value: successor, right: deleteBst(root.right, successor) };
}

export function traverseBst(root, order) {
  const values = [];
  if (!root) return values;
  if (order === 'Level order') {
    const queue = [root];
    while (queue.length) {
      const node = queue.shift();
      values.push(node.value);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    return values;
  }
  const visit = (node) => {
    if (!node) return;
    if (order === 'Preorder') values.push(node.value);
    visit(node.left);
    if (order === 'Inorder') values.push(node.value);
    visit(node.right);
    if (order === 'Postorder') values.push(node.value);
  };
  visit(root);
  return values;
}
