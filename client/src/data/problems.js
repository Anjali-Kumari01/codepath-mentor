import problemDatabase from './problemDatabase.json';
import { STARTER_TEMPLATES } from './starterCode.js';

const details = {
  1: {
    description: "Given an array of integers and a target, find the indices of two distinct elements whose sum equals the target. Exactly one solution exists.",
    inputFormat: "First line: integer n. Second line: n space-separated integers (nums). Third line: integer target.",
    outputFormat: "Print the two 0-based indices formatted as [i,j] without spaces.",
    constraints: ["2 <= n <= 10^4", "Each input has exactly one valid answer.", "You cannot use the same element twice."]
  },
  2: {
    description: "Given a string, repeatedly remove pairs of adjacent equal characters until no adjacent duplicates remain. Return the final string.",
    inputFormat: "A single line containing string s.",
    outputFormat: "Print the final string after all adjacent duplicate removals (or an empty line if empty).",
    constraints: ["1 <= s.length <= 10^5", "The string contains lowercase English letters."]
  },
  3: {
    description: "Given a string containing parentheses, square brackets and curly braces, determine whether the brackets are correctly matched and nested.",
    inputFormat: "A single line containing bracket string s.",
    outputFormat: "Print true if valid, or false otherwise.",
    constraints: ["1 <= s.length <= 10^4", "The string contains only bracket characters."]
  },
  4: {
    description: "Given daily stock prices, find the maximum profit possible by buying once and selling once on a later day. Return zero if no profit is possible.",
    inputFormat: "First line: integer n. Second line: n space-separated stock prices.",
    outputFormat: "Print a single integer representing the maximum profit.",
    constraints: ["1 <= n <= 10^5", "Prices are non-negative integers.", "Buy before selling."]
  },
  5: {
    description: "Given a sorted array of distinct integers and a target, find the target's index using binary search. Return -1 if it is absent.",
    inputFormat: "First line: integer n. Second line: n sorted space-separated integers. Third line: integer target.",
    outputFormat: "Print the 0-based index of target, or -1 if not found.",
    constraints: ["1 <= n <= 10^5", "Array is sorted in ascending order.", "All elements are distinct."]
  },
  6: {
    description: "Given an integer array, determine whether any value appears at least twice. Return true if duplicates exist and false otherwise.",
    inputFormat: "First line: integer n. Second line: n space-separated integers.",
    outputFormat: "Print true if any value appears more than once, otherwise false.",
    constraints: ["1 <= n <= 10^5", "Array values may be negative."]
  },
  7: {
    description: "Find the contiguous subarray with the largest possible sum and return that sum.",
    inputFormat: "First line: integer n. Second line: n space-separated integers.",
    outputFormat: "Print a single integer: the maximum contiguous subarray sum.",
    constraints: ["1 <= n <= 10^5", "Array contains positive, negative or zero values."]
  },
  8: {
    description: "Given a string, find the length of the longest substring that contains no repeated characters.",
    inputFormat: "A single line containing string s.",
    outputFormat: "Print the integer length of the longest substring without repeating characters.",
    constraints: ["0 <= s.length <= 10^5", "The string may contain letters, digits and symbols."]
  },
  9: {
    description: "Given two sorted linked lists, merge them into one sorted linked list and print the resulting values.",
    inputFormat: "Line 1: n1. Line 2: n1 sorted integers (empty if n1 = 0). Line 3: n2. Line 4: n2 sorted integers.",
    outputFormat: "Print the merged sorted values separated by spaces (empty line if both lists are empty).",
    constraints: ["Both input lists are sorted.", "Either list may be empty.", "Preserve duplicate values."]
  },
  10: {
    description: "You are climbing a staircase with n steps. You can climb either one or two steps at a time. Find the total number of distinct ways to reach the top.",
    inputFormat: "A single integer n.",
    outputFormat: "Print the total number of distinct ways to climb to the top.",
    constraints: ["1 <= n <= 45"]
  },
  11: {
    description: "Given a singly linked list, reverse its order and print the reversed list values.",
    inputFormat: "First line: integer n. Second line: n space-separated node values.",
    outputFormat: "Print the reversed list values separated by spaces.",
    constraints: ["0 <= n <= 10^5", "The list may be empty."]
  },
  12: {
    description: "Given an image represented by a grid of colors, a starting cell (sr, sc), and a new color, replace the starting cell's entire 4-directionally connected region of the same color with the new color.",
    inputFormat: "Line 1: rows cols. Next rows lines: cols space-separated integers. Last line: sr sc newColor.",
    outputFormat: "Print rows lines, each with cols space-separated integers.",
    constraints: ["1 <= rows, cols <= 50", "The starting cell is inside the grid.", "Only four-directionally connected cells are considered."]
  },
  13: {
    description: "Given two strings, determine whether the second string is an anagram of the first. Anagrams contain the same characters with the same frequencies.",
    inputFormat: "Line 1: string s. Line 2: string t.",
    outputFormat: "Print true if t is an anagram of s, otherwise false.",
    constraints: ["1 <= s.length, t.length <= 5 * 10^4", "Both strings contain lowercase English letters."]
  },
  14: {
    description: "Given an integer, determine whether it reads the same forward and backward. Negative numbers are not palindromes.",
    inputFormat: "A single integer x.",
    outputFormat: "Print true if x is a palindrome, otherwise false.",
    constraints: ["-2^31 <= x <= 2^31 - 1"]
  },
  15: {
    description: "Move all zero values in an array to the end while preserving the relative order of all non-zero elements.",
    inputFormat: "First line: integer n. Second line: n space-separated integers.",
    outputFormat: "Print the resulting array as space-separated integers.",
    constraints: ["1 <= n <= 10^4", "Perform the operation in place."]
  },
  16: {
    description: "Given two integer arrays, find their intersection. Each common value should appear only once, returned in ascending order.",
    inputFormat: "Line 1: n1. Line 2: n1 integers. Line 3: n2. Line 4: n2 integers.",
    outputFormat: "Print the distinct common integers in ascending order separated by spaces.",
    constraints: ["1 <= n, m <= 10^3", "The result contains distinct values in ascending order."]
  },
  17: {
    description: "Find the element that appears more than floor(n/2) times in the given array.",
    inputFormat: "First line: integer n. Second line: n space-separated integers.",
    outputFormat: "Print the majority element.",
    constraints: ["1 <= n <= 5 * 10^4", "A majority element is guaranteed to exist."]
  },
  18: {
    description: "An array contains n distinct numbers from the range 0 to n. Find the one number missing from this range.",
    inputFormat: "First line: integer n. Second line: n space-separated distinct integers.",
    outputFormat: "Print the missing integer.",
    constraints: ["0 <= n <= 10^4", "All values are distinct."]
  },
  19: {
    description: "Find the index of the first character in a string that appears exactly once. Return -1 if no such character exists.",
    inputFormat: "A single line containing string s.",
    outputFormat: "Print the 0-based index, or -1 if no unique character exists.",
    constraints: ["1 <= s.length <= 10^5", "The string contains lowercase English letters."]
  },
  20: {
    description: "Given a string, reverse its characters and print the resulting string.",
    inputFormat: "A single line containing string s.",
    outputFormat: "Print the reversed string.",
    constraints: ["1 <= s.length <= 10^5"]
  },
  21: {
    description: "Rotate an integer array to the right by k positions. Elements moved beyond the end wrap around to the beginning.",
    inputFormat: "Line 1: integer n. Line 2: n space-separated integers. Line 3: integer k.",
    outputFormat: "Print the rotated array as space-separated integers.",
    constraints: ["1 <= n <= 10^5", "0 <= k <= 10^5"]
  },
  22: {
    description: "For every array position, calculate the product of all elements except the element at that position. Do not use division.",
    inputFormat: "First line: integer n. Second line: n space-separated integers.",
    outputFormat: "Print n space-separated integers representing the products.",
    constraints: ["2 <= n <= 10^5", "The product of any prefix or suffix fits in a 32-bit integer."]
  },
  23: {
    description: "Find all unique triplets in an integer array whose three values add up to zero. Do not return duplicate triplets.",
    inputFormat: "First line: integer n. Second line: n space-separated integers.",
    outputFormat: "Print each unique triplet sorted in ascending order on its own line (triplets ordered lexicographically).",
    constraints: ["3 <= n <= 3000", "The result must not contain duplicate triplets."]
  },
  24: {
    description: "Given vertical lines represented by an array of heights, choose two lines that together with the x-axis form a container holding the maximum amount of water.",
    inputFormat: "First line: integer n. Second line: n space-separated heights.",
    outputFormat: "Print a single integer: the maximum water area.",
    constraints: ["2 <= n <= 10^5", "0 <= height[i] <= 10^4"]
  },
  25: {
    description: "Find the length of the longest consecutive sequence of integers in an unsorted array. The sequence does not need to be contiguous in the input.",
    inputFormat: "First line: integer n. Second line: n space-separated integers.",
    outputFormat: "Print the length of the longest consecutive integer sequence.",
    constraints: ["0 <= n <= 10^5", "The expected solution should run in O(n) time."]
  },
  26: {
    description: "Given a list of strings, group together all strings that are anagrams of one another.",
    inputFormat: "First line: integer n. Second line: n space-separated words.",
    outputFormat: "Print each anagram group on its own line (groups in order of first appearance, words inside each group sorted alphabetically).",
    constraints: ["1 <= n <= 10^4", "Strings contain lowercase English letters.", "Words within each output group should be sorted."]
  },
  27: {
    description: "Given an integer array and an integer k, return the k most frequent elements. Resolve frequency ties by choosing smaller values first.",
    inputFormat: "Line 1: integer n. Line 2: n space-separated integers. Line 3: integer k.",
    outputFormat: "Print k space-separated integers ordered by highest frequency (ties broken by smaller value first).",
    constraints: ["1 <= n <= 10^5", "1 <= k <= number of distinct elements."]
  },
  28: {
    description: "Given an integer array and a target k, count the number of contiguous subarrays whose sum equals k.",
    inputFormat: "Line 1: integer n. Line 2: n space-separated integers. Line 3: integer k.",
    outputFormat: "Print the count of subarrays with sum equal to k.",
    constraints: ["1 <= n <= 2 * 10^4", "Array values may be negative.", "The target may be negative."]
  },
  29: {
    description: "Given a sorted array and a target, find the first and last positions of that target. Return -1 -1 if it does not exist.",
    inputFormat: "Line 1: integer n. Line 2: n sorted integers. Line 3: integer target.",
    outputFormat: "Print two space-separated integers: firstIndex lastIndex (or -1 -1).",
    constraints: ["0 <= n <= 10^5", "Array is sorted in non-decreasing order."]
  },
  30: {
    description: "Search for a target in a sorted array that has been rotated at an unknown pivot. Return its index or -1.",
    inputFormat: "Line 1: integer n. Line 2: n space-separated rotated-sorted integers. Line 3: integer target.",
    outputFormat: "Print the 0-based index of target, or -1 if absent.",
    constraints: ["1 <= n <= 5000", "All values are distinct."]
  },
  31: {
    description: "Design a stack supporting push, pop, top and getMin operations. The getMin operation must return the minimum element currently in the stack.",
    inputFormat: "Line 1: integer q (number of operations). Next q lines: push <val>, pop, top, or getMin.",
    outputFormat: "For each top and getMin operation, print its return value on a new line.",
    constraints: ["Operations include push, pop, top and getMin.", "The stack is non-empty when top or getMin is called."]
  },
  32: {
    description: "For each day's temperature, calculate how many days must pass before a warmer temperature occurs. Return zero if no warmer day exists.",
    inputFormat: "First line: integer n. Second line: n space-separated daily temperatures.",
    outputFormat: "Print n space-separated integers representing days to wait.",
    constraints: ["1 <= n <= 10^5", "30 <= temperatures[i] <= 100"]
  },
  33: {
    description: "Given two arrays, find the next greater element for every value in the first array using its position in the second array. Return -1 when no greater element exists.",
    inputFormat: "Line 1: n1. Line 2: n1 integers (nums1). Line 3: n2. Line 4: n2 integers (nums2).",
    outputFormat: "Print n1 space-separated integers for the next greater elements.",
    constraints: ["1 <= n, m <= 1000", "All values in each array are unique.", "Every first-array value appears in the second array."]
  },
  34: {
    description: "Given a linked list, find and print the value of its middle node. If there are two middle nodes, return the second one.",
    inputFormat: "First line: integer n. Second line: n space-separated node values.",
    outputFormat: "Print the integer value of the middle node.",
    constraints: ["1 <= n <= 100", "The list contains at least one node."]
  },
  35: {
    description: "Determine whether a linked list contains a cycle. The input provides the 0-based index where the final node connects, or -1 if there is no cycle.",
    inputFormat: "Line 1: integer n. Line 2: n space-separated node values. Line 3: integer cycle index (or -1).",
    outputFormat: "Print true if a cycle exists, otherwise false.",
    constraints: ["0 <= n <= 10^4", "Cycle index is -1 or a valid node index."]
  },
  36: {
    description: "Given a linked list and an integer n, remove the nth node from the end and print the remaining list.",
    inputFormat: "Line 1: list length. Line 2: space-separated node values. Line 3: integer n (1-based from end).",
    outputFormat: "Print the remaining node values separated by spaces (or empty line if empty).",
    constraints: ["1 <= list length <= 30", "1 <= n <= list length."]
  },
  37: {
    description: "Given a binary tree in level-order format, invert the tree by swapping the left and right child of every node. Print the resulting level order.",
    inputFormat: "Line 1: token count n. Line 2: n level-order tokens (# represents null).",
    outputFormat: "Print the inverted tree in compact level-order format, space-separated.",
    constraints: ["0 <= number of nodes <= 100", "The tree is represented in level-order format."]
  },
  38: {
    description: "Find the maximum depth of a binary tree. The depth is the number of nodes along the longest path from the root to a leaf.",
    inputFormat: "Line 1: token count n. Line 2: n level-order tokens (# represents null).",
    outputFormat: "Print a single integer: the maximum depth.",
    constraints: ["0 <= number of nodes <= 10^4", "The tree is represented in level-order format."]
  },
  39: {
    description: "Given two binary trees, determine whether they have exactly the same structure and identical node values.",
    inputFormat: "Line 1: n1. Line 2: n1 level-order tokens for tree 1. Line 3: n2. Line 4: n2 level-order tokens for tree 2 (# = null).",
    outputFormat: "Print true if both trees are identical, otherwise false.",
    constraints: ["0 <= number of nodes <= 100", "The trees are represented in level-order format."]
  },
  40: {
    description: "Determine whether a binary tree is symmetric around its center. The left and right subtrees must be mirror images.",
    inputFormat: "Line 1: token count n. Line 2: n level-order tokens (# represents null).",
    outputFormat: "Print true if symmetric, otherwise false.",
    constraints: ["1 <= number of nodes <= 1000", "The tree is represented in level-order format."]
  },
  41: {
    description: "Return the level-order traversal of a binary tree. Print the values at each depth on a separate line.",
    inputFormat: "Line 1: token count n. Line 2: n level-order tokens (# represents null).",
    outputFormat: "Print each level's node values on its own line, separated by spaces.",
    constraints: ["0 <= number of nodes <= 2000", "The tree is represented in level-order format."]
  },
  42: {
    description: "Given a grid of 1s and 0s, count the number of islands. An island is a group of horizontally or vertically connected land cells.",
    inputFormat: "Line 1: rows cols. Next rows lines: strings of length cols containing '0' and '1'.",
    outputFormat: "Print a single integer: the number of islands.",
    constraints: ["1 <= rows, cols <= 300", "Grid contains only 0 and 1."]
  },
  43: {
    description: "Given a grid containing fresh oranges (1), rotten oranges (2), and empty cells (0), find the minimum number of minutes required for all fresh oranges to become rotten. Return -1 if impossible.",
    inputFormat: "Line 1: rows cols. Next rows lines: cols space-separated integers (0, 1, or 2).",
    outputFormat: "Print the minimum minutes elapsed, or -1 if any fresh orange remains unreachable.",
    constraints: ["1 <= rows, cols <= 10", "Grid values are 0, 1 or 2."]
  },
  44: {
    description: "Given a number of courses and prerequisite pairs [course, prereq], determine whether all courses can be completed without encountering a dependency cycle.",
    inputFormat: "Line 1: numCourses m. Next m lines: two integers (course prerequisite).",
    outputFormat: "Print true if all courses can be completed, otherwise false.",
    constraints: ["1 <= number of courses <= 2000", "0 <= number of prerequisite pairs <= 5000"]
  },
  45: {
    description: "Given coin denominations and a target amount, find the minimum number of coins required to make that amount. Return -1 if it is impossible.",
    inputFormat: "Line 1: integer n. Line 2: n space-separated coin values. Line 3: integer amount.",
    outputFormat: "Print the fewest coins needed, or -1 if the amount cannot be made.",
    constraints: ["1 <= number of denominations <= 12", "1 <= coin value <= 2^31 - 1", "0 <= amount <= 10^4"]
  },
  46: {
    description: "Given the amount of money in each house, find the maximum amount that can be robbed without robbing two adjacent houses.",
    inputFormat: "First line: integer n. Second line: n space-separated house amounts.",
    outputFormat: "Print the maximum amount that can be robbed.",
    constraints: ["1 <= n <= 100", "0 <= house value <= 400"]
  },
  47: {
    description: "Find the length of the longest strictly increasing subsequence in an integer array. The selected elements do not need to be adjacent.",
    inputFormat: "First line: integer n. Second line: n space-separated integers.",
    outputFormat: "Print the length of the longest strictly increasing subsequence.",
    constraints: ["1 <= n <= 2500", "-10^4 <= nums[i] <= 10^4"]
  },
  48: {
    description: "A robot starts at the top-left corner of an m by n grid and can move only right or down. Count the number of unique paths to the bottom-right corner.",
    inputFormat: "Two space-separated integers: m n.",
    outputFormat: "Print the number of unique paths.",
    constraints: ["1 <= m, n <= 100"]
  },
  49: {
    description: "Each array element represents the maximum jump length from that position. Determine whether you can reach the final index starting from index zero.",
    inputFormat: "First line: integer n. Second line: n space-separated non-negative jump lengths.",
    outputFormat: "Print true if the last index is reachable, otherwise false.",
    constraints: ["1 <= n <= 10^4", "0 <= nums[i] <= 10^5"]
  },
  50: {
    description: "Given a collection of intervals, merge every overlapping interval and return the resulting non-overlapping intervals in sorted order.",
    inputFormat: "Line 1: integer n. Next n lines: two space-separated integers (start end).",
    outputFormat: "Print each merged interval (start end) on its own line in ascending order.",
    constraints: ["1 <= n <= 10^4", "Each interval contains a start and end value.", "Intervals that touch at an endpoint should be merged."]
  }
};

export const problems = problemDatabase.map(problem => {
  const info = details[problem.id] || {
    description: "Solve the given programming problem using an efficient algorithm.",
    inputFormat: "Read input from standard input.",
    outputFormat: "Print the answer to standard output.",
    constraints: ["Follow the input and output format provided."]
  };

  return {
    ...problem,
    description: info.description,
    inputFormat: info.inputFormat,
    outputFormat: info.outputFormat,
    constraints: info.constraints,
    topics: problem.topic.split(',').map(t => t.trim()).filter(Boolean),
    examples: (problem.testCases || []).slice(0, 2).map(test => ({
      input: test.input,
      output: test.expected
    })),
    starterCode: STARTER_TEMPLATES[problem.id]
  };
});
