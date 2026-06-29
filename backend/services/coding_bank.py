"""Static catalogue of coding problems used by the Coding Test module."""

CODING_PROBLEMS = [
    {
        "id": "two-sum",
        "title": "Two Sum",
        "difficulty": "easy",
        "topic": "Arrays / Hash Map",
        "description": (
            "Given an array of integers `nums` and an integer `target`, return the indices "
            "of the two numbers that add up to `target`. You may assume that each input "
            "has exactly one solution, and you may not use the same element twice."
        ),
        "starter_code": "def two_sum(nums, target):\n    # your code here\n    pass\n",
        "test_cases": [
            {"input": "nums=[2,7,11,15], target=9", "expected": "[0, 1]"},
            {"input": "nums=[3,2,4], target=6", "expected": "[1, 2]"},
            {"input": "nums=[3,3], target=6", "expected": "[0, 1]"},
        ],
    },
    {
        "id": "valid-parentheses",
        "title": "Valid Parentheses",
        "difficulty": "easy",
        "topic": "Stack",
        "description": (
            "Given a string `s` containing only '()[]{}', determine if the input string "
            "is valid. Brackets must close in the correct order and match types."
        ),
        "starter_code": "def is_valid(s):\n    # your code here\n    pass\n",
        "test_cases": [
            {"input": "s='()'", "expected": "True"},
            {"input": "s='()[]{}'", "expected": "True"},
            {"input": "s='(]'", "expected": "False"},
        ],
    },
    {
        "id": "longest-substring",
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "medium",
        "topic": "Sliding Window",
        "description": (
            "Given a string `s`, find the length of the longest substring without "
            "repeating characters."
        ),
        "starter_code": "def length_of_longest_substring(s):\n    # your code here\n    pass\n",
        "test_cases": [
            {"input": "s='abcabcbb'", "expected": "3"},
            {"input": "s='bbbbb'", "expected": "1"},
            {"input": "s='pwwkew'", "expected": "3"},
        ],
    },
    {
        "id": "merge-intervals",
        "title": "Merge Intervals",
        "difficulty": "medium",
        "topic": "Sorting / Greedy",
        "description": (
            "Given an array of intervals where intervals[i] = [start_i, end_i], merge "
            "all overlapping intervals and return an array of the non-overlapping "
            "intervals that cover all the intervals in the input."
        ),
        "starter_code": "def merge(intervals):\n    # your code here\n    pass\n",
        "test_cases": [
            {"input": "[[1,3],[2,6],[8,10],[15,18]]", "expected": "[[1,6],[8,10],[15,18]]"},
            {"input": "[[1,4],[4,5]]", "expected": "[[1,5]]"},
        ],
    },
    {
        "id": "binary-tree-level-order",
        "title": "Binary Tree Level Order Traversal",
        "difficulty": "medium",
        "topic": "Trees / BFS",
        "description": (
            "Given the root of a binary tree, return the level order traversal of its "
            "nodes' values (i.e., from left to right, level by level)."
        ),
        "starter_code": "def level_order(root):\n    # your code here\n    pass\n",
        "test_cases": [
            {"input": "[3,9,20,null,null,15,7]", "expected": "[[3],[9,20],[15,7]]"},
            {"input": "[1]", "expected": "[[1]]"},
        ],
    },
    {
        "id": "word-break",
        "title": "Word Break",
        "difficulty": "hard",
        "topic": "Dynamic Programming",
        "description": (
            "Given a string `s` and a dictionary of strings `wordDict`, return true if "
            "`s` can be segmented into a space-separated sequence of one or more "
            "dictionary words."
        ),
        "starter_code": "def word_break(s, word_dict):\n    # your code here\n    pass\n",
        "test_cases": [
            {"input": "s='leetcode', wordDict=['leet','code']", "expected": "True"},
            {"input": "s='applepenapple', wordDict=['apple','pen']", "expected": "True"},
            {"input": "s='catsandog', wordDict=['cats','dog','sand','and','cat']", "expected": "False"},
        ],
    },
]


def get_problem(problem_id: str) -> dict | None:
    return next((p for p in CODING_PROBLEMS if p["id"] == problem_id), None)
