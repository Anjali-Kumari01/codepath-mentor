// Problem-specific starter code builders for C++, Java, and Python.
// Every template compiles/parses cleanly, reads the exact problem input format,
// calls a clearly typed solution function/class, and prints the expected output format.

function wrapCpp(includes, helpers, fnSignature, mainBody) {
  const extra = includes.length ? `${includes.join('\n')}\n` : '';
  const helperBlock = helpers ? `${helpers}\n\n` : '';
  return `#include <bits/stdc++.h>
${extra}using namespace std;

${helperBlock}${fnSignature}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

${mainBody}
    return 0;
}`;
}

function wrapJava(helpers, methodBlock, mainBody) {
  const helperBlock = helpers ? `${helpers}\n\n` : '';
  return `import java.util.*;
import java.io.*;

public class Main {
${helperBlock}${methodBlock}

    public static void main(String[] args) throws Exception {
${mainBody}
    }
}`;
}

function wrapPython(imports, helpers, fnBlock, mainBody) {
  const imp = ['import sys', ...imports].join('\n');
  const helperBlock = helpers ? `${helpers}\n\n` : '';
  return `${imp}

${helperBlock}${fnBlock}

def main():
${mainBody}

if __name__ == "__main__":
    main()
`;
}

// ---------- Reusable C++ / Java / Python Helper Snippets ----------

const CPP_LIST_NODE = `struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* buildList(const vector<int>& vals) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    for (int v : vals) {
        tail->next = new ListNode(v);
        tail = tail->next;
    }
    return dummy.next;
}

void printList(ListNode* head) {
    bool first = true;
    while (head) {
        if (!first) cout << ' ';
        cout << head->val;
        first = false;
        head = head->next;
    }
    cout << '\\n';
}`;

const JAVA_LIST_NODE = `    static class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
    }

    static ListNode buildList(int[] vals) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }

    static void printList(ListNode head) {
        StringBuilder sb = new StringBuilder();
        while (head != null) {
            if (sb.length() > 0) sb.append(' ');
            sb.append(head.val);
            head = head.next;
        }
        System.out.println(sb.toString());
    }`;

const PY_LIST_NODE = `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def build_list(vals):
    dummy = ListNode(0)
    tail = dummy
    for v in vals:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next

def print_list(head):
    vals = []
    while head:
        vals.append(str(head.val))
        head = head.next
    print(" ".join(vals))`;

const CPP_TREE_NODE = `struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* buildTree(const vector<string>& tokens) {
    if (tokens.empty() || tokens[0] == "#") return nullptr;
    TreeNode* root = new TreeNode(stoi(tokens[0]));
    queue<TreeNode*> q;
    q.push(root);
    size_t i = 1;
    while (!q.empty() && i < tokens.size()) {
        TreeNode* cur = q.front();
        q.pop();
        if (i < tokens.size() && tokens[i] != "#") {
            cur->left = new TreeNode(stoi(tokens[i]));
            q.push(cur->left);
        }
        i++;
        if (i < tokens.size() && tokens[i] != "#") {
            cur->right = new TreeNode(stoi(tokens[i]));
            q.push(cur->right);
        }
        i++;
    }
    return root;
}`;

const JAVA_TREE_NODE = `    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int val) { this.val = val; }
    }

    static TreeNode buildTree(String[] tokens) {
        if (tokens.length == 0 || tokens[0].equals("#")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(tokens[0]));
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < tokens.length) {
            TreeNode cur = q.poll();
            if (i < tokens.length && !tokens[i].equals("#")) {
                cur.left = new TreeNode(Integer.parseInt(tokens[i]));
                q.offer(cur.left);
            }
            i++;
            if (i < tokens.length && !tokens[i].equals("#")) {
                cur.right = new TreeNode(Integer.parseInt(tokens[i]));
                q.offer(cur.right);
            }
            i++;
        }
        return root;
    }`;

const PY_TREE_NODE = `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def build_tree(tokens):
    if not tokens or tokens[0] == "#":
        return None
    root = TreeNode(int(tokens[0]))
    q = deque([root])
    i = 1
    while q and i < len(tokens):
        cur = q.popleft()
        if i < len(tokens) and tokens[i] != "#":
            cur.left = TreeNode(int(tokens[i]))
            q.append(cur.left)
        i += 1
        if i < len(tokens) and tokens[i] != "#":
            cur.right = TreeNode(int(tokens[i]))
            q.append(cur.right)
        i += 1
    return root`;

// ---------- Pattern Builders ----------

function intArrayToInt(fnCpp, fnJava, fnPy, paramName = 'nums') {
  const pyParam = paramName;
  return {
    cpp: wrapCpp(
      [],
      '',
      `int ${fnCpp}(const vector<int>& ${paramName}) {
    // TODO: Implement your solution here.
    return 0;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> ${paramName}(n);
    for (int i = 0; i < n; ++i) cin >> ${paramName}[i];

    cout << ${fnCpp}(${paramName}) << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int ${fnJava}(int[] ${paramName}) {
        // TODO: Implement your solution here.
        return 0;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] ${paramName} = new int[n];
        for (int i = 0; i < n; i++) ${paramName}[i] = sc.nextInt();

        System.out.println(${fnJava}(${paramName}));`
    ),
    python: wrapPython(
      [],
      '',
      `def ${fnPy}(${pyParam}):
    # TODO: Implement your solution here.
    return 0`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    ${pyParam} = [int(x) for x in tokens[1:1 + n]]

    print(${fnPy}(${pyParam}))`
    ),
  };
}

function intArrayToBool(fnCpp, fnJava, fnPy, paramName = 'nums') {
  return {
    cpp: wrapCpp(
      [],
      '',
      `bool ${fnCpp}(const vector<int>& ${paramName}) {
    // TODO: Implement your solution here.
    return false;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> ${paramName}(n);
    for (int i = 0; i < n; ++i) cin >> ${paramName}[i];

    cout << (${fnCpp}(${paramName}) ? "true" : "false") << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static boolean ${fnJava}(int[] ${paramName}) {
        // TODO: Implement your solution here.
        return false;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] ${paramName} = new int[n];
        for (int i = 0; i < n; i++) ${paramName}[i] = sc.nextInt();

        System.out.println(${fnJava}(${paramName}) ? "true" : "false");`
    ),
    python: wrapPython(
      [],
      '',
      `def ${fnPy}(${paramName}):
    # TODO: Implement your solution here.
    return False`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    ${paramName} = [int(x) for x in tokens[1:1 + n]]

    print("true" if ${fnPy}(${paramName}) else "false")`
    ),
  };
}

function intArrayAndIntToInt(fnCpp, fnJava, fnPy, secondParam = 'target') {
  return {
    cpp: wrapCpp(
      [],
      '',
      `int ${fnCpp}(const vector<int>& nums, int ${secondParam}) {
    // TODO: Implement your solution here.
    return 0;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];
    int ${secondParam} = 0;
    cin >> ${secondParam};

    cout << ${fnCpp}(nums, ${secondParam}) << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int ${fnJava}(int[] nums, int ${secondParam}) {
        // TODO: Implement your solution here.
        return 0;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int ${secondParam} = sc.nextInt();

        System.out.println(${fnJava}(nums, ${secondParam}));`
    ),
    python: wrapPython(
      [],
      '',
      `def ${fnPy}(nums, ${secondParam}):
    # TODO: Implement your solution here.
    return 0`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    nums = [int(x) for x in tokens[1:1 + n]]
    ${secondParam} = int(tokens[1 + n])

    print(${fnPy}(nums, ${secondParam}))`
    ),
  };
}

function intArrayToIntArray(fnCpp, fnJava, fnPy, paramName = 'nums') {
  return {
    cpp: wrapCpp(
      [],
      '',
      `vector<int> ${fnCpp}(const vector<int>& ${paramName}) {
    // TODO: Implement your solution here.
    return ${paramName};
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> ${paramName}(n);
    for (int i = 0; i < n; ++i) cin >> ${paramName}[i];

    vector<int> result = ${fnCpp}(${paramName});
    for (size_t i = 0; i < result.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << result[i];
    }
    cout << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int[] ${fnJava}(int[] ${paramName}) {
        // TODO: Implement your solution here.
        return ${paramName};
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] ${paramName} = new int[n];
        for (int i = 0; i < n; i++) ${paramName}[i] = sc.nextInt();

        int[] result = ${fnJava}(${paramName});
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < result.length; i++) {
            if (i > 0) sb.append(' ');
            sb.append(result[i]);
        }
        System.out.println(sb.toString());`
    ),
    python: wrapPython(
      [],
      '',
      `def ${fnPy}(${paramName}):
    # TODO: Implement your solution here.
    return ${paramName}`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    ${paramName} = [int(x) for x in tokens[1:1 + n]]

    result = ${fnPy}(${paramName}) or []
    print(" ".join(map(str, result)))`
    ),
  };
}

function singleLineString(fnCpp, fnJava, fnPy, returnType) {
  const cppRet = returnType === 'bool' ? 'bool' : returnType === 'int' ? 'int' : 'string';
  const cppDef = returnType === 'bool' ? 'false' : returnType === 'int' ? '0' : '""';
  const cppPrint =
    returnType === 'bool'
      ? `cout << (${fnCpp}(s) ? "true" : "false") << '\\n';`
      : `cout << ${fnCpp}(s) << '\\n';`;

  const javaRet = returnType === 'bool' ? 'boolean' : returnType === 'int' ? 'int' : 'String';
  const javaDef = returnType === 'bool' ? 'false' : returnType === 'int' ? '0' : '""';
  const javaPrint =
    returnType === 'bool'
      ? `System.out.println(${fnJava}(s) ? "true" : "false");`
      : `System.out.println(${fnJava}(s));`;

  const pyDef = returnType === 'bool' ? 'False' : returnType === 'int' ? '0' : '""';
  const pyPrint =
    returnType === 'bool'
      ? `print("true" if ${fnPy}(s) else "false")`
      : `print(${fnPy}(s))`;

  return {
    cpp: wrapCpp(
      [],
      '',
      `${cppRet} ${fnCpp}(const string& s) {
    // TODO: Implement your solution here.
    return ${cppDef};
}`,
      `    string s;
    if (!getline(cin, s)) s = "";
    if (!s.empty() && s.back() == '\\r') s.pop_back();

    ${cppPrint}`
    ),
    java: wrapJava(
      '',
      `    static ${javaRet} ${fnJava}(String s) {
        // TODO: Implement your solution here.
        return ${javaDef};
    }`,
      `        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        if (s == null) s = "";

        ${javaPrint}`
    ),
    python: wrapPython(
      [],
      '',
      `def ${fnPy}(s):
    # TODO: Implement your solution here.
    return ${pyDef}`,
      `    s = sys.stdin.readline().rstrip("\\r\\n")
    ${pyPrint}`
    ),
  };
}

// ---------- All 50 Problem Starter Templates ----------

export const STARTER_TEMPLATES = {
  // 1. Two Sum (outputs [i,j])
  1: {
    cpp: wrapCpp(
      [],
      '',
      `vector<int> twoSum(const vector<int>& nums, int target) {
    // TODO: Find two distinct indices whose values sum to target.
    return {};
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];
    int target = 0;
    cin >> target;

    vector<int> ans = twoSum(nums, target);
    if (ans.size() == 2) {
        cout << "[" << ans[0] << "," << ans[1] << "]\\n";
    }`
    ),
    java: wrapJava(
      '',
      `    static int[] twoSum(int[] nums, int target) {
        // TODO: Find two distinct indices whose values sum to target.
        return new int[0];
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();

        int[] ans = twoSum(nums, target);
        if (ans.length == 2) {
            System.out.println("[" + ans[0] + "," + ans[1] + "]");
        }`
    ),
    python: wrapPython(
      [],
      '',
      `def two_sum(nums, target):
    # TODO: Find two distinct indices whose values sum to target.
    return []`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    nums = [int(x) for x in tokens[1:1 + n]]
    target = int(tokens[1 + n])

    ans = two_sum(nums, target) or []
    if len(ans) == 2:
        print(f"[{ans[0]},{ans[1]}]")`
    ),
  },

  // 2. Remove Adjacent Duplicates in String
  2: singleLineString('removeDuplicates', 'removeDuplicates', 'remove_duplicates', 'string'),

  // 3. Valid Parentheses
  3: singleLineString('isValid', 'isValid', 'is_valid', 'bool'),

  // 4. Best Time to Buy and Sell Stock
  4: intArrayToInt('maxProfit', 'maxProfit', 'max_profit', 'prices'),

  // 5. Binary Search
  5: intArrayAndIntToInt('search', 'search', 'search', 'target'),

  // 6. Contains Duplicate
  6: intArrayToBool('containsDuplicate', 'containsDuplicate', 'contains_duplicate'),

  // 7. Maximum Subarray
  7: intArrayToInt('maxSubArray', 'maxSubArray', 'max_sub_array'),

  // 8. Longest Substring Without Repeating Characters
  8: singleLineString(
    'lengthOfLongestSubstring',
    'lengthOfLongestSubstring',
    'length_of_longest_substring',
    'int'
  ),

  // 9. Merge Two Sorted Lists
  9: {
    cpp: wrapCpp(
      [],
      CPP_LIST_NODE,
      `ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
    // TODO: Merge the two sorted linked lists and return the new head.
    return nullptr;
}`,
      `    int n1 = 0, n2 = 0;
    if (!(cin >> n1)) return 0;
    vector<int> vals1(n1);
    for (int i = 0; i < n1; ++i) cin >> vals1[i];
    if (!(cin >> n2)) n2 = 0;
    vector<int> vals2(n2);
    for (int i = 0; i < n2; ++i) cin >> vals2[i];

    ListNode* list1 = buildList(vals1);
    ListNode* list2 = buildList(vals2);
    ListNode* merged = mergeTwoLists(list1, list2);
    printList(merged);`
    ),
    java: wrapJava(
      JAVA_LIST_NODE,
      `    static ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        // TODO: Merge the two sorted linked lists and return the new head.
        return null;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n1 = sc.nextInt();
        int[] vals1 = new int[n1];
        for (int i = 0; i < n1; i++) vals1[i] = sc.nextInt();
        int n2 = sc.hasNextInt() ? sc.nextInt() : 0;
        int[] vals2 = new int[n2];
        for (int i = 0; i < n2; i++) vals2[i] = sc.nextInt();

        ListNode list1 = buildList(vals1);
        ListNode list2 = buildList(vals2);
        ListNode merged = mergeTwoLists(list1, list2);
        printList(merged);`
    ),
    python: wrapPython(
      [],
      PY_LIST_NODE,
      `def merge_two_lists(list1, list2):
    # TODO: Merge the two sorted linked lists and return the new head.
    return None`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    idx = 0
    n1 = int(tokens[idx]); idx += 1
    vals1 = [int(x) for x in tokens[idx:idx + n1]]; idx += n1
    n2 = int(tokens[idx]) if idx < len(tokens) else 0; idx += 1
    vals2 = [int(x) for x in tokens[idx:idx + n2]]

    list1 = build_list(vals1)
    list2 = build_list(vals2)
    merged = merge_two_lists(list1, list2)
    print_list(merged)`
    ),
  },

  // 10. Climbing Stairs
  10: {
    cpp: wrapCpp(
      [],
      '',
      `int climbStairs(int n) {
    // TODO: Return the number of distinct ways to reach step n.
    return 0;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    cout << climbStairs(n) << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int climbStairs(int n) {
        // TODO: Return the number of distinct ways to reach step n.
        return 0;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        System.out.println(climbStairs(n));`
    ),
    python: wrapPython(
      [],
      '',
      `def climb_stairs(n):
    # TODO: Return the number of distinct ways to reach step n.
    return 0`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    print(climb_stairs(n))`
    ),
  },

  // 11. Reverse Linked List
  11: {
    cpp: wrapCpp(
      [],
      CPP_LIST_NODE,
      `ListNode* reverseList(ListNode* head) {
    // TODO: Reverse the linked list and return the new head.
    return head;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> vals(n);
    for (int i = 0; i < n; ++i) cin >> vals[i];

    ListNode* head = buildList(vals);
    ListNode* reversed = reverseList(head);
    printList(reversed);`
    ),
    java: wrapJava(
      JAVA_LIST_NODE,
      `    static ListNode reverseList(ListNode head) {
        // TODO: Reverse the linked list and return the new head.
        return head;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] vals = new int[n];
        for (int i = 0; i < n; i++) vals[i] = sc.nextInt();

        ListNode head = buildList(vals);
        ListNode reversed = reverseList(head);
        printList(reversed);`
    ),
    python: wrapPython(
      [],
      PY_LIST_NODE,
      `def reverse_list(head):
    # TODO: Reverse the linked list and return the new head.
    return head`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    vals = [int(x) for x in tokens[1:1 + n]]

    head = build_list(vals)
    reversed_head = reverse_list(head)
    print_list(reversed_head)`
    ),
  },

  // 12. Flood Fill
  12: {
    cpp: wrapCpp(
      [],
      '',
      `vector<vector<int>> floodFill(vector<vector<int>>& image, int sr, int sc, int newColor) {
    // TODO: Fill the connected region starting at (sr, sc) with newColor.
    return image;
}`,
      `    int rows = 0, cols = 0;
    if (!(cin >> rows >> cols)) return 0;
    vector<vector<int>> image(rows, vector<int>(cols));
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < cols; ++c) cin >> image[r][c];
    }
    int sr = 0, sc = 0, newColor = 0;
    cin >> sr >> sc >> newColor;

    vector<vector<int>> res = floodFill(image, sr, sc, newColor);
    for (int r = 0; r < (int)res.size(); ++r) {
        for (int c = 0; c < (int)res[r].size(); ++c) {
            if (c > 0) cout << ' ';
            cout << res[r][c];
        }
        cout << '\\n';
    }`
    ),
    java: wrapJava(
      '',
      `    static int[][] floodFill(int[][] image, int sr, int sc, int newColor) {
        // TODO: Fill the connected region starting at (sr, sc) with newColor.
        return image;
    }`,
      `        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) return;
        int rows = scanner.nextInt();
        int cols = scanner.nextInt();
        int[][] image = new int[rows][cols];
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) image[r][c] = scanner.nextInt();
        }
        int sr = scanner.nextInt();
        int sc = scanner.nextInt();
        int newColor = scanner.nextInt();

        int[][] res = floodFill(image, sr, sc, newColor);
        for (int r = 0; r < res.length; r++) {
            StringBuilder sb = new StringBuilder();
            for (int c = 0; c < res[r].length; c++) {
                if (c > 0) sb.append(' ');
                sb.append(res[r][c]);
            }
            System.out.println(sb.toString());
        }`
    ),
    python: wrapPython(
      ['from collections import deque'],
      '',
      `def flood_fill(image, sr, sc, new_color):
    # TODO: Fill the connected region starting at (sr, sc) with new_color.
    return image`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    idx = 0
    rows, cols = int(tokens[idx]), int(tokens[idx + 1]); idx += 2
    image = []
    for _ in range(rows):
        image.append([int(x) for x in tokens[idx:idx + cols]])
        idx += cols
    sr, sc, new_color = int(tokens[idx]), int(tokens[idx + 1]), int(tokens[idx + 2])

    res = flood_fill(image, sr, sc, new_color) or image
    for row in res:
        print(" ".join(map(str, row)))`
    ),
  },

  // 13. Valid Anagram
  13: {
    cpp: wrapCpp(
      [],
      '',
      `bool isAnagram(const string& s, const string& t) {
    // TODO: Return true if t is an anagram of s, false otherwise.
    return false;
}`,
      `    string s, t;
    if (!getline(cin, s)) s = "";
    if (!getline(cin, t)) t = "";
    if (!s.empty() && s.back() == '\\r') s.pop_back();
    if (!t.empty() && t.back() == '\\r') t.pop_back();

    cout << (isAnagram(s, t) ? "true" : "false") << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static boolean isAnagram(String s, String t) {
        // TODO: Return true if t is an anagram of s, false otherwise.
        return false;
    }`,
      `        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        String t = br.readLine();
        if (s == null) s = "";
        if (t == null) t = "";

        System.out.println(isAnagram(s, t) ? "true" : "false");`
    ),
    python: wrapPython(
      ['from collections import Counter'],
      '',
      `def is_anagram(s, t):
    # TODO: Return True if t is an anagram of s, False otherwise.
    return False`,
      `    lines = sys.stdin.read().splitlines()
    s = lines[0] if len(lines) > 0 else ""
    t = lines[1] if len(lines) > 1 else ""

    print("true" if is_anagram(s, t) else "false")`
    ),
  },

  // 14. Palindrome Number
  14: {
    cpp: wrapCpp(
      [],
      '',
      `bool isPalindrome(int x) {
    // TODO: Return true if x reads the same forward and backward.
    return false;
}`,
      `    int x = 0;
    if (!(cin >> x)) return 0;
    cout << (isPalindrome(x) ? "true" : "false") << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static boolean isPalindrome(int x) {
        // TODO: Return true if x reads the same forward and backward.
        return false;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int x = sc.nextInt();
        System.out.println(isPalindrome(x) ? "true" : "false");`
    ),
    python: wrapPython(
      [],
      '',
      `def is_palindrome(x):
    # TODO: Return True if x reads the same forward and backward.
    return False`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    x = int(tokens[0])
    print("true" if is_palindrome(x) else "false")`
    ),
  },

  // 15. Move Zeroes
  15: intArrayToIntArray('moveZeroes', 'moveZeroes', 'move_zeroes'),

  // 16. Intersection of Two Arrays (sorted distinct common values)
  16: {
    cpp: wrapCpp(
      [],
      '',
      `vector<int> intersection(const vector<int>& nums1, const vector<int>& nums2) {
    // TODO: Return distinct common elements sorted in ascending order.
    return {};
}`,
      `    int n1 = 0, n2 = 0;
    if (!(cin >> n1)) return 0;
    vector<int> nums1(n1);
    for (int i = 0; i < n1; ++i) cin >> nums1[i];
    cin >> n2;
    vector<int> nums2(n2);
    for (int i = 0; i < n2; ++i) cin >> nums2[i];

    vector<int> res = intersection(nums1, nums2);
    for (size_t i = 0; i < res.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << res[i];
    }
    cout << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int[] intersection(int[] nums1, int[] nums2) {
        // TODO: Return distinct common elements sorted in ascending order.
        return new int[0];
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n1 = sc.nextInt();
        int[] nums1 = new int[n1];
        for (int i = 0; i < n1; i++) nums1[i] = sc.nextInt();
        int n2 = sc.nextInt();
        int[] nums2 = new int[n2];
        for (int i = 0; i < n2; i++) nums2[i] = sc.nextInt();

        int[] res = intersection(nums1, nums2);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < res.length; i++) {
            if (i > 0) sb.append(' ');
            sb.append(res[i]);
        }
        System.out.println(sb.toString());`
    ),
    python: wrapPython(
      [],
      '',
      `def intersection(nums1, nums2):
    # TODO: Return distinct common elements sorted in ascending order.
    return []`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    idx = 0
    n1 = int(tokens[idx]); idx += 1
    nums1 = [int(x) for x in tokens[idx:idx + n1]]; idx += n1
    n2 = int(tokens[idx]); idx += 1
    nums2 = [int(x) for x in tokens[idx:idx + n2]]

    res = intersection(nums1, nums2) or []
    print(" ".join(map(str, res)))`
    ),
  },

  // 17. Majority Element
  17: intArrayToInt('majorityElement', 'majorityElement', 'majority_element'),

  // 18. Missing Number
  18: intArrayToInt('missingNumber', 'missingNumber', 'missing_number'),

  // 19. First Unique Character in a String
  19: singleLineString('firstUniqChar', 'firstUniqChar', 'first_uniq_char', 'int'),

  // 20. Reverse String
  20: singleLineString('reverseString', 'reverseString', 'reverse_string', 'string'),

  // 21. Rotate Array
  21: {
    cpp: wrapCpp(
      [],
      '',
      `void rotate(vector<int>& nums, int k) {
    // TODO: Rotate nums to the right by k positions in place.
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];
    int k = 0;
    cin >> k;

    rotate(nums, k);
    for (int i = 0; i < n; ++i) {
        if (i > 0) cout << ' ';
        cout << nums[i];
    }
    cout << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static void rotate(int[] nums, int k) {
        // TODO: Rotate nums to the right by k positions in place.
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int k = sc.nextInt();

        rotate(nums, k);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(' ');
            sb.append(nums[i]);
        }
        System.out.println(sb.toString());`
    ),
    python: wrapPython(
      [],
      '',
      `def rotate(nums, k):
    # TODO: Rotate nums to the right by k positions in place.
    return nums`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    nums = [int(x) for x in tokens[1:1 + n]]
    k = int(tokens[1 + n])

    rotate(nums, k)
    print(" ".join(map(str, nums)))`
    ),
  },

  // 22. Product of Array Except Self
  22: intArrayToIntArray('productExceptSelf', 'productExceptSelf', 'product_except_self'),

  // 23. 3Sum
  23: {
    cpp: wrapCpp(
      [],
      '',
      `vector<vector<int>> threeSum(vector<int>& nums) {
    // TODO: Return all unique triplets [a, b, c] in sorted order that sum to 0.
    return {};
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];

    vector<vector<int>> triplets = threeSum(nums);
    for (const auto& t : triplets) {
        cout << t[0] << ' ' << t[1] << ' ' << t[2] << '\\n';
    }`
    ),
    java: wrapJava(
      '',
      `    static List<List<Integer>> threeSum(int[] nums) {
        // TODO: Return all unique triplets [a, b, c] in sorted order that sum to 0.
        return new ArrayList<>();
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();

        List<List<Integer>> triplets = threeSum(nums);
        for (List<Integer> t : triplets) {
            System.out.println(t.get(0) + " " + t.get(1) + " " + t.get(2));
        }`
    ),
    python: wrapPython(
      [],
      '',
      `def three_sum(nums):
    # TODO: Return all unique triplets [a, b, c] in sorted order that sum to 0.
    return []`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    nums = [int(x) for x in tokens[1:1 + n]]

    triplets = three_sum(nums) or []
    for t in triplets:
        print(f"{t[0]} {t[1]} {t[2]}")`
    ),
  },

  // 24. Container With Most Water
  24: intArrayToInt('maxArea', 'maxArea', 'max_area', 'height'),

  // 25. Longest Consecutive Sequence
  25: intArrayToInt('longestConsecutive', 'longestConsecutive', 'longest_consecutive'),

  // 26. Group Anagrams
  26: {
    cpp: wrapCpp(
      [],
      '',
      `vector<vector<string>> groupAnagrams(const vector<string>& strs) {
    // TODO: Group anagrams together (preserve first-seen group order; sort words inside each group).
    return {};
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<string> strs(n);
    for (int i = 0; i < n; ++i) cin >> strs[i];

    vector<vector<string>> groups = groupAnagrams(strs);
    for (const auto& group : groups) {
        for (size_t i = 0; i < group.size(); ++i) {
            if (i > 0) cout << ' ';
            cout << group[i];
        }
        cout << '\\n';
    }`
    ),
    java: wrapJava(
      '',
      `    static List<List<String>> groupAnagrams(String[] strs) {
        // TODO: Group anagrams together (preserve first-seen group order; sort words inside each group).
        return new ArrayList<>();
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        String[] strs = new String[n];
        for (int i = 0; i < n; i++) strs[i] = sc.next();

        List<List<String>> groups = groupAnagrams(strs);
        for (List<String> group : groups) {
            System.out.println(String.join(" ", group));
        }`
    ),
    python: wrapPython(
      ['from collections import defaultdict'],
      '',
      `def group_anagrams(strs):
    # TODO: Group anagrams together (preserve first-seen group order; sort words inside each group).
    return []`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    strs = tokens[1:1 + n]

    groups = group_anagrams(strs) or []
    for group in groups:
        print(" ".join(group))`
    ),
  },

  // 27. Top K Frequent Elements
  27: {
    cpp: wrapCpp(
      [],
      '',
      `vector<int> topKFrequent(const vector<int>& nums, int k) {
    // TODO: Return the k most frequent elements (break frequency ties by smaller value first).
    return {};
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];
    int k = 0;
    cin >> k;

    vector<int> res = topKFrequent(nums, k);
    for (size_t i = 0; i < res.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << res[i];
    }
    cout << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int[] topKFrequent(int[] nums, int k) {
        // TODO: Return the k most frequent elements (break frequency ties by smaller value first).
        return new int[0];
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int k = sc.nextInt();

        int[] res = topKFrequent(nums, k);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < res.length; i++) {
            if (i > 0) sb.append(' ');
            sb.append(res[i]);
        }
        System.out.println(sb.toString());`
    ),
    python: wrapPython(
      ['from collections import Counter'],
      '',
      `def top_k_frequent(nums, k):
    # TODO: Return the k most frequent elements (break frequency ties by smaller value first).
    return []`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    nums = [int(x) for x in tokens[1:1 + n]]
    k = int(tokens[1 + n])

    res = top_k_frequent(nums, k) or []
    print(" ".join(map(str, res)))`
    ),
  },

  // 28. Subarray Sum Equals K
  28: intArrayAndIntToInt('subarraySum', 'subarraySum', 'subarray_sum', 'k'),

  // 29. Find First and Last Position
  29: {
    cpp: wrapCpp(
      [],
      '',
      `vector<int> searchRange(const vector<int>& nums, int target) {
    // TODO: Return {firstIndex, lastIndex}, or {-1, -1} if target is absent.
    return {-1, -1};
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];
    int target = 0;
    cin >> target;

    vector<int> ans = searchRange(nums, target);
    cout << ans[0] << ' ' << ans[1] << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int[] searchRange(int[] nums, int target) {
        // TODO: Return new int[]{firstIndex, lastIndex}, or new int[]{-1, -1}.
        return new int[]{-1, -1};
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();

        int[] ans = searchRange(nums, target);
        System.out.println(ans[0] + " " + ans[1]);`
    ),
    python: wrapPython(
      [],
      '',
      `def search_range(nums, target):
    # TODO: Return [first_index, last_index], or [-1, -1] if target is absent.
    return [-1, -1]`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    nums = [int(x) for x in tokens[1:1 + n]]
    target = int(tokens[1 + n])

    ans = search_range(nums, target) or [-1, -1]
    print(f"{ans[0]} {ans[1]}")`
    ),
  },

  // 30. Search in Rotated Sorted Array
  30: intArrayAndIntToInt('search', 'search', 'search', 'target'),

  // 31. Min Stack
  31: {
    cpp: wrapCpp(
      [],
      `class MinStack {
public:
    MinStack() {
        // TODO: Initialize data structures.
    }

    void push(int val) {
        // TODO: Push val onto the stack.
    }

    void pop() {
        // TODO: Remove the top element.
    }

    int top() {
        // TODO: Return the top element.
        return 0;
    }

    int getMin() {
        // TODO: Return the minimum element in the stack.
        return 0;
    }
};`,
      '',
      `    int q = 0;
    if (!(cin >> q)) return 0;
    MinStack st;
    for (int i = 0; i < q; ++i) {
        string cmd;
        cin >> cmd;
        if (cmd == "push") {
            int val;
            cin >> val;
            st.push(val);
        } else if (cmd == "pop") {
            st.pop();
        } else if (cmd == "top") {
            cout << st.top() << '\\n';
        } else if (cmd == "getMin") {
            cout << st.getMin() << '\\n';
        }
    }`
    ),
    java: wrapJava(
      `    static class MinStack {
        public MinStack() {
            // TODO: Initialize data structures.
        }

        public void push(int val) {
            // TODO: Push val onto the stack.
        }

        public void pop() {
            // TODO: Remove the top element.
        }

        public int top() {
            // TODO: Return the top element.
            return 0;
        }

        public int getMin() {
            // TODO: Return the minimum element in the stack.
            return 0;
        }
    }`,
      '',
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int q = sc.nextInt();
        MinStack st = new MinStack();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            if (cmd.equals("push")) {
                int val = sc.nextInt();
                st.push(val);
            } else if (cmd.equals("pop")) {
                st.pop();
            } else if (cmd.equals("top")) {
                System.out.println(st.top());
            } else if (cmd.equals("getMin")) {
                System.out.println(st.getMin());
            }
        }`
    ),
    python: wrapPython(
      [],
      `class MinStack:
    def __init__(self):
        # TODO: Initialize data structures.
        pass

    def push(self, val):
        # TODO: Push val onto the stack.
        pass

    def pop(self):
        # TODO: Remove the top element.
        pass

    def top(self):
        # TODO: Return the top element.
        return 0

    def get_min(self):
        # TODO: Return the minimum element in the stack.
        return 0`,
      '',
      `    lines = sys.stdin.read().splitlines()
    if not lines:
        return
    q = int(lines[0].strip())
    st = MinStack()
    for line in lines[1:1 + q]:
        parts = line.split()
        if not parts:
            continue
        cmd = parts[0]
        if cmd == "push":
            st.push(int(parts[1]))
        elif cmd == "pop":
            st.pop()
        elif cmd == "top":
            print(st.top())
        elif cmd == "getMin":
            print(st.get_min())`
    ),
  },

  // 32. Daily Temperatures
  32: intArrayToIntArray('dailyTemperatures', 'dailyTemperatures', 'daily_temperatures', 'temperatures'),

  // 33. Next Greater Element I
  33: {
    cpp: wrapCpp(
      [],
      '',
      `vector<int> nextGreaterElement(const vector<int>& nums1, const vector<int>& nums2) {
    // TODO: Find the next greater element in nums2 for each element of nums1.
    return vector<int>(nums1.size(), -1);
}`,
      `    int n1 = 0, n2 = 0;
    if (!(cin >> n1)) return 0;
    vector<int> nums1(n1);
    for (int i = 0; i < n1; ++i) cin >> nums1[i];
    cin >> n2;
    vector<int> nums2(n2);
    for (int i = 0; i < n2; ++i) cin >> nums2[i];

    vector<int> res = nextGreaterElement(nums1, nums2);
    for (size_t i = 0; i < res.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << res[i];
    }
    cout << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int[] nextGreaterElement(int[] nums1, int[] nums2) {
        // TODO: Find the next greater element in nums2 for each element of nums1.
        int[] res = new int[nums1.length];
        Arrays.fill(res, -1);
        return res;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n1 = sc.nextInt();
        int[] nums1 = new int[n1];
        for (int i = 0; i < n1; i++) nums1[i] = sc.nextInt();
        int n2 = sc.nextInt();
        int[] nums2 = new int[n2];
        for (int i = 0; i < n2; i++) nums2[i] = sc.nextInt();

        int[] res = nextGreaterElement(nums1, nums2);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < res.length; i++) {
            if (i > 0) sb.append(' ');
            sb.append(res[i]);
        }
        System.out.println(sb.toString());`
    ),
    python: wrapPython(
      [],
      '',
      `def next_greater_element(nums1, nums2):
    # TODO: Find the next greater element in nums2 for each element of nums1.
    return [-1] * len(nums1)`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    idx = 0
    n1 = int(tokens[idx]); idx += 1
    nums1 = [int(x) for x in tokens[idx:idx + n1]]; idx += n1
    n2 = int(tokens[idx]); idx += 1
    nums2 = [int(x) for x in tokens[idx:idx + n2]]

    res = next_greater_element(nums1, nums2) or []
    print(" ".join(map(str, res)))`
    ),
  },

  // 34. Middle of Linked List
  34: {
    cpp: wrapCpp(
      [],
      CPP_LIST_NODE,
      `ListNode* middleNode(ListNode* head) {
    // TODO: Return the middle node (second middle node if even length).
    return head;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> vals(n);
    for (int i = 0; i < n; ++i) cin >> vals[i];

    ListNode* head = buildList(vals);
    ListNode* mid = middleNode(head);
    if (mid) cout << mid->val << '\\n';`
    ),
    java: wrapJava(
      JAVA_LIST_NODE,
      `    static ListNode middleNode(ListNode head) {
        // TODO: Return the middle node (second middle node if even length).
        return head;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] vals = new int[n];
        for (int i = 0; i < n; i++) vals[i] = sc.nextInt();

        ListNode head = buildList(vals);
        ListNode mid = middleNode(head);
        if (mid != null) System.out.println(mid.val);`
    ),
    python: wrapPython(
      [],
      PY_LIST_NODE,
      `def middle_node(head):
    # TODO: Return the middle node (second middle node if even length).
    return head`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    vals = [int(x) for x in tokens[1:1 + n]]

    head = build_list(vals)
    mid = middle_node(head)
    if mid is not None:
        print(mid.val)`
    ),
  },

  // 35. Linked List Cycle
  35: {
    cpp: wrapCpp(
      [],
      `struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* buildCyclicList(const vector<int>& vals, int pos) {
    if (vals.empty()) return nullptr;
    vector<ListNode*> nodes;
    nodes.reserve(vals.size());
    for (int v : vals) nodes.push_back(new ListNode(v));
    for (size_t i = 0; i + 1 < nodes.size(); ++i) nodes[i]->next = nodes[i + 1];
    if (pos >= 0 && pos < (int)nodes.size()) nodes.back()->next = nodes[pos];
    return nodes[0];
}`,
      `bool hasCycle(ListNode* head) {
    // TODO: Return true if the linked list has a cycle, false otherwise.
    return false;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> vals(n);
    for (int i = 0; i < n; ++i) cin >> vals[i];
    int pos = -1;
    cin >> pos;

    ListNode* head = buildCyclicList(vals, pos);
    cout << (hasCycle(head) ? "true" : "false") << '\\n';`
    ),
    java: wrapJava(
      `    static class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
    }

    static ListNode buildCyclicList(int[] vals, int pos) {
        if (vals.length == 0) return null;
        ListNode[] nodes = new ListNode[vals.length];
        for (int i = 0; i < vals.length; i++) nodes[i] = new ListNode(vals[i]);
        for (int i = 0; i + 1 < nodes.length; i++) nodes[i].next = nodes[i + 1];
        if (pos >= 0 && pos < nodes.length) nodes[nodes.length - 1].next = nodes[pos];
        return nodes[0];
    }`,
      `    static boolean hasCycle(ListNode head) {
        // TODO: Return true if the linked list has a cycle, false otherwise.
        return false;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] vals = new int[n];
        for (int i = 0; i < n; i++) vals[i] = sc.nextInt();
        int pos = sc.nextInt();

        ListNode head = buildCyclicList(vals, pos);
        System.out.println(hasCycle(head) ? "true" : "false");`
    ),
    python: wrapPython(
      [],
      `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def build_cyclic_list(vals, pos):
    if not vals:
        return None
    nodes = [ListNode(v) for v in vals]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if 0 <= pos < len(nodes):
        nodes[-1].next = nodes[pos]
    return nodes[0]`,
      `def has_cycle(head):
    # TODO: Return True if the linked list has a cycle, False otherwise.
    return False`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    vals = [int(x) for x in tokens[1:1 + n]]
    pos = int(tokens[1 + n])

    head = build_cyclic_list(vals, pos)
    print("true" if has_cycle(head) else "false")`
    ),
  },

  // 36. Remove Nth Node From End
  36: {
    cpp: wrapCpp(
      [],
      CPP_LIST_NODE,
      `ListNode* removeNthFromEnd(ListNode* head, int n) {
    // TODO: Remove the nth node from the end and return the updated head.
    return head;
}`,
      `    int len = 0;
    if (!(cin >> len)) return 0;
    vector<int> vals(len);
    for (int i = 0; i < len; ++i) cin >> vals[i];
    int n = 0;
    cin >> n;

    ListNode* head = buildList(vals);
    head = removeNthFromEnd(head, n);
    printList(head);`
    ),
    java: wrapJava(
      JAVA_LIST_NODE,
      `    static ListNode removeNthFromEnd(ListNode head, int n) {
        // TODO: Remove the nth node from the end and return the updated head.
        return head;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int len = sc.nextInt();
        int[] vals = new int[len];
        for (int i = 0; i < len; i++) vals[i] = sc.nextInt();
        int n = sc.nextInt();

        ListNode head = buildList(vals);
        head = removeNthFromEnd(head, n);
        printList(head);`
    ),
    python: wrapPython(
      [],
      PY_LIST_NODE,
      `def remove_nth_from_end(head, n):
    # TODO: Remove the nth node from the end and return the updated head.
    return head`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    length = int(tokens[0])
    vals = [int(x) for x in tokens[1:1 + length]]
    n = int(tokens[1 + length])

    head = build_list(vals)
    head = remove_nth_from_end(head, n)
    print_list(head)`
    ),
  },

  // 37. Invert Binary Tree
  37: {
    cpp: wrapCpp(
      [],
      `${CPP_TREE_NODE}

void printTreeLevelOrder(TreeNode* root) {
    if (!root) {
        cout << '\\n';
        return;
    }
    vector<string> out;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        TreeNode* cur = q.front();
        q.pop();
        if (cur) {
            out.push_back(to_string(cur->val));
            q.push(cur->left);
            q.push(cur->right);
        } else {
            out.push_back("#");
        }
    }
    while (!out.empty() && out.back() == "#") out.pop_back();
    for (size_t i = 0; i < out.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << out[i];
    }
    cout << '\\n';
}`,
      `TreeNode* invertTree(TreeNode* root) {
    // TODO: Swap left and right children recursively or iteratively.
    return root;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<string> tokens(n);
    for (int i = 0; i < n; ++i) cin >> tokens[i];

    TreeNode* root = buildTree(tokens);
    root = invertTree(root);
    printTreeLevelOrder(root);`
    ),
    java: wrapJava(
      `${JAVA_TREE_NODE}

    static void printTreeLevelOrder(TreeNode root) {
        if (root == null) {
            System.out.println();
            return;
        }
        List<String> out = new ArrayList<>();
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        while (!q.isEmpty()) {
            TreeNode cur = q.poll();
            if (cur != null) {
                out.add(String.valueOf(cur.val));
                q.offer(cur.left);
                q.offer(cur.right);
            } else {
                out.add("#");
            }
        }
        while (!out.isEmpty() && out.get(out.size() - 1).equals("#")) {
            out.remove(out.size() - 1);
        }
        System.out.println(String.join(" ", out));
    }`,
      `    static TreeNode invertTree(TreeNode root) {
        // TODO: Swap left and right children recursively or iteratively.
        return root;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        String[] tokens = new String[n];
        for (int i = 0; i < n; i++) tokens[i] = sc.next();

        TreeNode root = buildTree(tokens);
        root = invertTree(root);
        printTreeLevelOrder(root);`
    ),
    python: wrapPython(
      ['from collections import deque'],
      `${PY_TREE_NODE}

def print_tree_level_order(root):
    if not root:
        print()
        return
    out = []
    q = deque([root])
    while q:
        cur = q.popleft()
        if cur:
            out.append(str(cur.val))
            q.append(cur.left)
            q.append(cur.right)
        else:
            out.append("#")
    while out and out[-1] == "#":
        out.pop()
    print(" ".join(out))`,
      `def invert_tree(root):
    # TODO: Swap left and right children recursively or iteratively.
    return root`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    tree_tokens = tokens[1:1 + n]

    root = build_tree(tree_tokens)
    root = invert_tree(root)
    print_tree_level_order(root)`
    ),
  },

  // 38. Maximum Depth of Binary Tree
  38: {
    cpp: wrapCpp(
      [],
      CPP_TREE_NODE,
      `int maxDepth(TreeNode* root) {
    // TODO: Return the maximum depth of the binary tree.
    return 0;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<string> tokens(n);
    for (int i = 0; i < n; ++i) cin >> tokens[i];

    TreeNode* root = buildTree(tokens);
    cout << maxDepth(root) << '\\n';`
    ),
    java: wrapJava(
      JAVA_TREE_NODE,
      `    static int maxDepth(TreeNode root) {
        // TODO: Return the maximum depth of the binary tree.
        return 0;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        String[] tokens = new String[n];
        for (int i = 0; i < n; i++) tokens[i] = sc.next();

        TreeNode root = buildTree(tokens);
        System.out.println(maxDepth(root));`
    ),
    python: wrapPython(
      ['from collections import deque'],
      PY_TREE_NODE,
      `def max_depth(root):
    # TODO: Return the maximum depth of the binary tree.
    return 0`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    tree_tokens = tokens[1:1 + n]

    root = build_tree(tree_tokens)
    print(max_depth(root))`
    ),
  },

  // 39. Same Tree
  39: {
    cpp: wrapCpp(
      [],
      CPP_TREE_NODE,
      `bool isSameTree(TreeNode* p, TreeNode* q) {
    // TODO: Return true if both trees have identical structure and values.
    return false;
}`,
      `    int n1 = 0, n2 = 0;
    if (!(cin >> n1)) return 0;
    vector<string> tokens1(n1);
    for (int i = 0; i < n1; ++i) cin >> tokens1[i];
    if (!(cin >> n2)) n2 = 0;
    vector<string> tokens2(n2);
    for (int i = 0; i < n2; ++i) cin >> tokens2[i];

    TreeNode* p = buildTree(tokens1);
    TreeNode* q = buildTree(tokens2);
    cout << (isSameTree(p, q) ? "true" : "false") << '\\n';`
    ),
    java: wrapJava(
      JAVA_TREE_NODE,
      `    static boolean isSameTree(TreeNode p, TreeNode q) {
        // TODO: Return true if both trees have identical structure and values.
        return false;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n1 = sc.nextInt();
        String[] tokens1 = new String[n1];
        for (int i = 0; i < n1; i++) tokens1[i] = sc.next();
        int n2 = sc.hasNextInt() ? sc.nextInt() : 0;
        String[] tokens2 = new String[n2];
        for (int i = 0; i < n2; i++) tokens2[i] = sc.next();

        TreeNode p = buildTree(tokens1);
        TreeNode q = buildTree(tokens2);
        System.out.println(isSameTree(p, q) ? "true" : "false");`
    ),
    python: wrapPython(
      ['from collections import deque'],
      PY_TREE_NODE,
      `def is_same_tree(p, q):
    # TODO: Return True if both trees have identical structure and values.
    return False`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    idx = 0
    n1 = int(tokens[idx]); idx += 1
    tokens1 = tokens[idx:idx + n1]; idx += n1
    n2 = int(tokens[idx]) if idx < len(tokens) else 0; idx += 1
    tokens2 = tokens[idx:idx + n2]

    p = build_tree(tokens1)
    q = build_tree(tokens2)
    print("true" if is_same_tree(p, q) else "false")`
    ),
  },

  // 40. Symmetric Tree
  40: {
    cpp: wrapCpp(
      [],
      CPP_TREE_NODE,
      `bool isSymmetric(TreeNode* root) {
    // TODO: Return true if the binary tree is symmetric around its center.
    return false;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<string> tokens(n);
    for (int i = 0; i < n; ++i) cin >> tokens[i];

    TreeNode* root = buildTree(tokens);
    cout << (isSymmetric(root) ? "true" : "false") << '\\n';`
    ),
    java: wrapJava(
      JAVA_TREE_NODE,
      `    static boolean isSymmetric(TreeNode root) {
        // TODO: Return true if the binary tree is symmetric around its center.
        return false;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        String[] tokens = new String[n];
        for (int i = 0; i < n; i++) tokens[i] = sc.next();

        TreeNode root = buildTree(tokens);
        System.out.println(isSymmetric(root) ? "true" : "false");`
    ),
    python: wrapPython(
      ['from collections import deque'],
      PY_TREE_NODE,
      `def is_symmetric(root):
    # TODO: Return True if the binary tree is symmetric around its center.
    return False`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    tree_tokens = tokens[1:1 + n]

    root = build_tree(tree_tokens)
    print("true" if is_symmetric(root) else "false")`
    ),
  },

  // 41. Binary Tree Level Order Traversal
  41: {
    cpp: wrapCpp(
      [],
      CPP_TREE_NODE,
      `vector<vector<int>> levelOrder(TreeNode* root) {
    // TODO: Return the level-order traversal as a list of levels.
    return {};
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<string> tokens(n);
    for (int i = 0; i < n; ++i) cin >> tokens[i];

    TreeNode* root = buildTree(tokens);
    vector<vector<int>> levels = levelOrder(root);
    for (const auto& level : levels) {
        for (size_t i = 0; i < level.size(); ++i) {
            if (i > 0) cout << ' ';
            cout << level[i];
        }
        cout << '\\n';
    }`
    ),
    java: wrapJava(
      JAVA_TREE_NODE,
      `    static List<List<Integer>> levelOrder(TreeNode root) {
        // TODO: Return the level-order traversal as a list of levels.
        return new ArrayList<>();
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        String[] tokens = new String[n];
        for (int i = 0; i < n; i++) tokens[i] = sc.next();

        TreeNode root = buildTree(tokens);
        List<List<Integer>> levels = levelOrder(root);
        for (List<Integer> level : levels) {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < level.size(); i++) {
                if (i > 0) sb.append(' ');
                sb.append(level.get(i));
            }
            System.out.println(sb.toString());
        }`
    ),
    python: wrapPython(
      ['from collections import deque'],
      PY_TREE_NODE,
      `def level_order(root):
    # TODO: Return the level-order traversal as a list of levels.
    return []`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    tree_tokens = tokens[1:1 + n]

    root = build_tree(tree_tokens)
    levels = level_order(root) or []
    for level in levels:
        print(" ".join(map(str, level)))`
    ),
  },

  // 42. Number of Islands
  42: {
    cpp: wrapCpp(
      [],
      '',
      `int numIslands(vector<vector<char>>& grid) {
    // TODO: Count the number of islands ('1's connected 4-directionally).
    return 0;
}`,
      `    int rows = 0, cols = 0;
    if (!(cin >> rows >> cols)) return 0;
    vector<vector<char>> grid(rows, vector<char>(cols));
    for (int r = 0; r < rows; ++r) {
        string row;
        cin >> row;
        for (int c = 0; c < cols; ++c) {
            grid[r][c] = row[c];
        }
    }

    cout << numIslands(grid) << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int numIslands(char[][] grid) {
        // TODO: Count the number of islands ('1's connected 4-directionally).
        return 0;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int rows = sc.nextInt();
        int cols = sc.nextInt();
        char[][] grid = new char[rows][cols];
        for (int r = 0; r < rows; r++) {
            String row = sc.next();
            for (int c = 0; c < cols; c++) {
                grid[r][c] = row.charAt(c);
            }
        }

        System.out.println(numIslands(grid));`
    ),
    python: wrapPython(
      ['from collections import deque'],
      '',
      `def num_islands(grid):
    # TODO: Count the number of islands ('1's connected 4-directionally).
    return 0`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    rows, cols = int(tokens[0]), int(tokens[1])
    grid = [list(row[:cols]) for row in tokens[2:2 + rows]]

    print(num_islands(grid))`
    ),
  },

  // 43. Rotting Oranges
  43: {
    cpp: wrapCpp(
      [],
      '',
      `int orangesRotting(vector<vector<int>>& grid) {
    // TODO: Return minimum minutes until no fresh orange remains, or -1 if impossible.
    return -1;
}`,
      `    int rows = 0, cols = 0;
    if (!(cin >> rows >> cols)) return 0;
    vector<vector<int>> grid(rows, vector<int>(cols));
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < cols; ++c) cin >> grid[r][c];
    }

    cout << orangesRotting(grid) << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int orangesRotting(int[][] grid) {
        // TODO: Return minimum minutes until no fresh orange remains, or -1 if impossible.
        return -1;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int rows = sc.nextInt();
        int cols = sc.nextInt();
        int[][] grid = new int[rows][cols];
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) grid[r][c] = sc.nextInt();
        }

        System.out.println(orangesRotting(grid));`
    ),
    python: wrapPython(
      ['from collections import deque'],
      '',
      `def oranges_rotting(grid):
    # TODO: Return minimum minutes until no fresh orange remains, or -1 if impossible.
    return -1`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    rows, cols = int(tokens[0]), int(tokens[1])
    idx = 2
    grid = []
    for _ in range(rows):
        grid.append([int(x) for x in tokens[idx:idx + cols]])
        idx += cols

    print(oranges_rotting(grid))`
    ),
  },

  // 44. Course Schedule
  44: {
    cpp: wrapCpp(
      [],
      '',
      `bool canFinish(int numCourses, const vector<vector<int>>& prerequisites) {
    // TODO: Return true if all courses can be finished (no dependency cycle).
    return false;
}`,
      `    int numCourses = 0, m = 0;
    if (!(cin >> numCourses >> m)) return 0;
    vector<vector<int>> prerequisites(m, vector<int>(2));
    for (int i = 0; i < m; ++i) {
        cin >> prerequisites[i][0] >> prerequisites[i][1];
    }

    cout << (canFinish(numCourses, prerequisites) ? "true" : "false") << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static boolean canFinish(int numCourses, int[][] prerequisites) {
        // TODO: Return true if all courses can be finished (no dependency cycle).
        return false;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int numCourses = sc.nextInt();
        int m = sc.nextInt();
        int[][] prerequisites = new int[m][2];
        for (int i = 0; i < m; i++) {
            prerequisites[i][0] = sc.nextInt();
            prerequisites[i][1] = sc.nextInt();
        }

        System.out.println(canFinish(numCourses, prerequisites) ? "true" : "false");`
    ),
    python: wrapPython(
      ['from collections import deque'],
      '',
      `def can_finish(num_courses, prerequisites):
    # TODO: Return True if all courses can be finished (no dependency cycle).
    return False`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    num_courses, m = int(tokens[0]), int(tokens[1])
    prerequisites = []
    idx = 2
    for _ in range(m):
        prerequisites.append([int(tokens[idx]), int(tokens[idx + 1])])
        idx += 2

    print("true" if can_finish(num_courses, prerequisites) else "false")`
    ),
  },

  // 45. Coin Change
  45: {
    cpp: wrapCpp(
      [],
      '',
      `int coinChange(const vector<int>& coins, int amount) {
    // TODO: Return minimum number of coins to make amount, or -1 if impossible.
    return -1;
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> coins(n);
    for (int i = 0; i < n; ++i) cin >> coins[i];
    int amount = 0;
    cin >> amount;

    cout << coinChange(coins, amount) << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int coinChange(int[] coins, int amount) {
        // TODO: Return minimum number of coins to make amount, or -1 if impossible.
        return -1;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();
        int amount = sc.nextInt();

        System.out.println(coinChange(coins, amount));`
    ),
    python: wrapPython(
      [],
      '',
      `def coin_change(coins, amount):
    # TODO: Return minimum number of coins to make amount, or -1 if impossible.
    return -1`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    coins = [int(x) for x in tokens[1:1 + n]]
    amount = int(tokens[1 + n])

    print(coin_change(coins, amount))`
    ),
  },

  // 46. House Robber
  46: intArrayToInt('rob', 'rob', 'rob'),

  // 47. Longest Increasing Subsequence
  47: intArrayToInt('lengthOfLIS', 'lengthOfLIS', 'length_of_lis'),

  // 48. Unique Paths
  48: {
    cpp: wrapCpp(
      [],
      '',
      `int uniquePaths(int m, int n) {
    // TODO: Return the number of unique paths from top-left to bottom-right.
    return 0;
}`,
      `    int m = 0, n = 0;
    if (!(cin >> m >> n)) return 0;
    cout << uniquePaths(m, n) << '\\n';`
    ),
    java: wrapJava(
      '',
      `    static int uniquePaths(int m, int n) {
        // TODO: Return the number of unique paths from top-left to bottom-right.
        return 0;
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int m = sc.nextInt();
        int n = sc.nextInt();
        System.out.println(uniquePaths(m, n));`
    ),
    python: wrapPython(
      [],
      '',
      `def unique_paths(m, n):
    # TODO: Return the number of unique paths from top-left to bottom-right.
    return 0`,
      `    tokens = sys.stdin.read().split()
    if len(tokens) < 2:
        return
    m, n = int(tokens[0]), int(tokens[1])
    print(unique_paths(m, n))`
    ),
  },

  // 49. Jump Game
  49: intArrayToBool('canJump', 'canJump', 'can_jump'),

  // 50. Merge Intervals
  50: {
    cpp: wrapCpp(
      [],
      '',
      `vector<vector<int>> merge(vector<vector<int>>& intervals) {
    // TODO: Merge all overlapping intervals and return them sorted by start.
    return {};
}`,
      `    int n = 0;
    if (!(cin >> n)) return 0;
    vector<vector<int>> intervals(n, vector<int>(2));
    for (int i = 0; i < n; ++i) {
        cin >> intervals[i][0] >> intervals[i][1];
    }

    vector<vector<int>> merged = merge(intervals);
    for (const auto& interval : merged) {
        cout << interval[0] << ' ' << interval[1] << '\\n';
    }`
    ),
    java: wrapJava(
      '',
      `    static int[][] merge(int[][] intervals) {
        // TODO: Merge all overlapping intervals and return them sorted by start.
        return new int[0][0];
    }`,
      `        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[][] intervals = new int[n][2];
        for (int i = 0; i < n; i++) {
            intervals[i][0] = sc.nextInt();
            intervals[i][1] = sc.nextInt();
        }

        int[][] merged = merge(intervals);
        for (int[] interval : merged) {
            System.out.println(interval[0] + " " + interval[1]);
        }`
    ),
    python: wrapPython(
      [],
      '',
      `def merge(intervals):
    # TODO: Merge all overlapping intervals and return them sorted by start.
    return []`,
      `    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    intervals = []
    idx = 1
    for _ in range(n):
        intervals.append([int(tokens[idx]), int(tokens[idx + 1])])
        idx += 2

    merged = merge(intervals) or []
    for interval in merged:
        print(f"{interval[0]} {interval[1]}")`
    ),
  },
};
