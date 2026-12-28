---
title: "LeetCode 56 · 合并区间：从两两比较到双指针扫描"
description: "记录自己的三次解法迭代，掌握区间排序、引用传递、贪心合并与整体复杂度分析。"
tags:
  - 算法题解
  - 区间
  - 排序
  - 双指针
  - 贪心
  - C++
---

<script setup>
import { withBase } from 'vitepress'
</script>

# LeetCode 56. 合并区间

- 难度：中等
- 语言：C++17
- 题目：[合并区间](https://leetcode.cn/problems/merge-intervals/)
- 核心思想：按左端点排序 + 贪心 + 双指针扫描

本文记录从自己的初始解法出发，经历代码纠错、超时分析，最终独立实现通过测试的优化算法。重点不只是得到答案，更是理解为什么排序能够消除重复比较，以及为什么双层循环也能达到线性扫描复杂度。

## 1. 题目描述

给定若干闭区间 `intervals[i] = [start_i, end_i]`，将所有重叠的区间合并，返回一组互不重叠的区间，使它们恰好覆盖原来所有区间覆盖的范围。

数据规模：最多 10,000 个区间，端点为非负整数，且每个区间的左端点不大于右端点。

### 示例

| 输入 | 输出 | 原因 |
| --- | --- | --- |
| `[[1,3],[2,6],[8,10],[15,18]]` | `[[1,6],[8,10],[15,18]]` | 前两个区间重叠 |
| `[[1,4],[4,5]]` | `[[1,5]]` | 闭区间端点相接也算重叠 |
| `[[1,4],[2,3]]` | `[[1,4]]` | 后一区间被前一区间包含 |
| `[[5,6],[1,2],[2,5]]` | `[[1,6]]` | 相交关系可以通过中间区间传递 |

## 2. 基础知识：如何判断两个区间相交？

设两个闭区间为 A=[a₀,a₁]、B=[b₀,b₁]。

不相交的情况只有两种：

- A 在 B 左侧：`a[1] < b[0]`
- A 在 B 右侧：`a[0] > b[1]`

因此，通用的合并判断如下：

```cpp
if (a[1] < b[0] || a[0] > b[1])
    return;
```

如果相交，合并区间的左端点取最小值，右端点取最大值：

```cpp
vector<int> temp = {
    min(a[0], b[0]),
    max(a[1], b[1])
};
```

例如 [1,3] 与 [2,6] 合并为 [1,6]。若是 [1,4] 与 [4,5]，也需要合并，因为两者共同包含端点 4。

### 交互演示：相交、包含、相接与分离

<iframe :src="withBase('/demos/leetcode/leetcode-0056-interactive.html#overlap')" sandbox="allow-scripts" title="闭区间相交判断" width="100%" height="530" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0056-interactive.html#overlap')">?????????</a>

## 3. 第一次尝试：两两比较 + set 去重

最直观的办法是枚举两个区间，相交就把它们改成合并后的区间，最后使用集合去重。

这是我的初始代码：

```cpp
class Solution {
public:
    void submerge(vector<int>& a, vector<int> b) {
        if (a[1] < b[0] || a[0] > b[1]) return;
        vector<int> temp = {min(a[0],b[0]),max(a[1],b[1])};
        a = temp;
        b = temp;
    }

    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        int n = intervals.size();

        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                submerge(intervals[i], intervals[j]);

        set<vector<int>> res;
        for (int i = 0; i < n; i++) {
            res.insert(intervals[i]);
        }

        vector<vector<int>> result;
        for (auto i : res) result.push_back(i);
        return result;
    }
};
```

### 3.1 错误一：引用传递与值传递

```cpp
void submerge(vector<int>& a, vector<int> b)
```

| 参数 | 传递方式 | 函数中赋值会修改原对象吗？ |
| --- | --- | --- |
| `vector<int>& a` | 引用传递 | 会 |
| `vector<int> b` | 值传递，创建副本 | 不会 |

所以执行 `b = temp;` 只修改了局部副本，而原始 intervals[j] 没有同步变化。

反例：`[[1,2],[5,6],[2,5]]`。

| 执行阶段 | intervals[0] | intervals[1] | intervals[2] |
| --- | --- | --- | --- |
| 初始 | [1,2] | [5,6] | [2,5] |
| i=0 完成 | [1,5] | [5,6] | [2,5] |
| i=1 完成 | [1,5] | [1,6] | [2,5] |
| i=2 完成 | [1,5] | [1,6] | [1,6] |

最终 set 去重得到 [[1,5],[1,6]]，但正确答案是 [[1,6]]。

### 3.2 错误二：set 不具备区间合并语义

```cpp
set<vector<int>> res;
res.insert({1, 5});
res.insert({1, 6});
cout << res.size(); // 2
```

set 只根据元素的比较关系去重，两个不同端点的 vector 即使有包含关系，也不是相同的元素。

在这里，去重只是补救重复结果，并不等同于真正解决区间合并问题。

## 4. 第二次尝试：排序 + 减少两两比较

修改 b 为引用，对区间先排序，并将 j 的起点设为 i+1：

```cpp
class Solution {
public:
    void submerge(vector<int>& a, vector<int>& b) {
        if (a[1] < b[0]) return;

        vector<int> temp = {a[0],max(a[1],b[1])};

        a = temp;
        b = temp;
    }

    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        int n = intervals.size();
        sort(intervals.begin(),intervals.end());

        for (int i = 0; i < n; i++)
            for (int j = i+1; j < n; j++)
                submerge(intervals[i], intervals[j]);

        set<vector<int>> res;
        for (int i = 0; i < n; i++) {
            res.insert(intervals[i]);
        }

        vector<vector<int>> result;
        for (auto i : res) result.push_back(i);
        return result;
    }
};
```

这次修复了参数问题，也减少了比较次数，但是运行超时（TLE）。

比较次数由 $n^2$ 降为：

$$
(n-1)+(n-2)+\cdots+1=\frac{n(n-1)}{2}
$$

当 n=10000 时，仍然需要 49,995,000 次函数调用。每次合并还可能创建临时 vector 并进行两次赋值。

**常数倍的优化不等于时间复杂度级别的优化。** 两种枚举都是 $O(n^2)$。

### 4.1 为什么排序很有用？

二维 vector 作为外层容器的每个元素也是 vector。C++17 中 vector 的默认比较采用字典序，因此：

```cpp
sort(intervals.begin(), intervals.end());
```

会先比较左端点；左端点相同时，再比较右端点。

例如：

```text
排序前：[[8,10], [2,6], [15,18], [1,3]]
排序后：[[1,3], [2,6], [8,10], [15,18]]
```

在从左到右扫描时，当前合并区间 A 的左端点始终不大于后续候选区间 B 的左端点，所以只需要判断：

```cpp
if (a[1] < b[0]) return false;
```

相交时只更新右端点：

```cpp
a[1] = max(a[1], b[1]);
```

注意：这里的简化依赖有序扫描的前提，不适用于任意未排序的区间对。

如果当前合并区间与后续第一个候选不相交，由于后面的左端点只会更大，它也不可能与更后面的区间相交。

### 4.2 添加 break 为什么还不够？

在双层循环内遇到不相交区间可以提前 break，但如果所有区间均相交，则仍然会执行 $n(n-1)/2$ 次比较。

真正的优化应当是：已经合并过的区间不再作为新的合并起点。

<iframe :src="withBase('/demos/leetcode/leetcode-0056-interactive.html#complexity')" sandbox="allow-scripts" title="比较次数与复杂度" width="100%" height="440" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0056-interactive.html#complexity')">?????????</a>

## 5. 最终解法：排序 + 双指针 + 贪心

假设排序结果为：

```text
[[1,3], [2,4], [3,6], [8,10], [10,12], [15,18]]
```

从第一个区间开始合并：

1. [1,3] 与 [2,4] 相交，合并为 [1,4]。
2. [1,4] 与 [3,6] 相交，合并为 [1,6]。
3. 遇到 [8,10]，不再相交，保存 [1,6]。
4. 直接跳到 [8,10]，而不是回头处理 [2,4]、[3,6]。
5. 继续合并下一组，直到扫描结束。

使用两个指针（这里是数组下标，不是 C++ 内存指针）：

- i：当前这一组合并区间的起点。
- j：下一个待判断的区间。
- intervals[i]：当前累积合并结果。

### 5.1 最终通过测试的代码（保留原实现）

```cpp
class Solution {
public:
    bool submerge(vector<int>& a, vector<int>& b) {
        if (a[1] < b[0])return false;
        a[1] = max(a[1],b[1]);
        return true;
    }
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        int n = intervals.size();
        sort(intervals.begin(),intervals.end());
        vector<vector<int>> result;

        int i = 0;
        while(i < n){
            int j = i + 1;
            while(j < n && submerge(intervals[i], intervals[j]))j++;
            result.push_back(intervals[i]);
            i = j;
        }
            
        return result;
    }
};
```

### 5.2 submerge 的返回值

```cpp
bool submerge(vector<int>& a, vector<int>& b)
```

函数有两项职责：

- 相交时，直接修改 a 的右端点并返回 true。
- 不相交时，不修改区间并返回 false。

因为 b 只用于读取，所以还可以把其类型改为 `const vector<int>& b`，表达只读意图。不过原代码已经正确，可以保留。

### 5.3 while 条件中的短路求值

```cpp
while(j < n && submerge(intervals[i], intervals[j]))j++;
```

逻辑与运算符 && 从左向右求值，如果 j<n 为 false，右侧的 submerge 就不会执行。

因此，当 j==n 时不会访问 intervals[n]，避免了越界。

同时，submerge 并不只是判断函数：它在返回 true 前还会更新 intervals[i]，这一副作用正是连续合并的关键。

### 5.4 i = j 的作用

内层循环退出只有两种可能：

- j==n：已扫描到最后一个区间；
- 当前合并区间的右端点小于 intervals[j] 的左端点：j 是下一组尚未处理的起点。

此时把 intervals[i] 放入 result，然后令 i=j，就能跳过已经完成合并的全部区间。

不要写成 i=j+1，否则会漏掉第一个未合并的区间。

### 5.5 逐步交互模拟

<iframe :src="withBase('/demos/leetcode/leetcode-0056-interactive.html#scan')" sandbox="allow-scripts" title="双指针合并区间算法模拟" width="100%" height="940" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0056-interactive.html#scan')">?????????</a>

### 5.6 执行过程表

| 动作 | i | j | 当前累积区间 | result |
| --- | ---: | ---: | --- | --- |
| 初始化第一组 | 0 | 1 | [1,3] | [] |
| 合并 [2,4] | 0 | 2 | [1,4] | [] |
| 合并 [3,6] | 0 | 3 | [1,6] | [] |
| 与 [8,10] 不相交，保存第一组 | 3 | — | — | [[1,6]] |
| 初始化第二组 | 3 | 4 | [8,10] | [[1,6]] |
| 合并 [10,12] | 3 | 5 | [8,12] | [[1,6]] |
| 与 [15,18] 不相交，保存第二组 | 5 | — | — | [[1,6],[8,12]] |
| 初始化第三组 | 5 | 6 | [15,18] | [[1,6],[8,12]] |
| j==n，保存最后一组 | 6 | — | — | [[1,6],[8,12],[15,18]] |

## 6. 正确性证明

在处理每一组时，维持以下不变量：

1. intervals[i] 是本组已经成功合并的原始区间（下标 i 到 j-1）的并集。
2. 这些区间的并集是一个连续闭区间，且左端点最小、右端点为当前所有右端点的最大值。
3. result 已经保存所有此前完成的组，它们与当前和后续区间互不重叠。

### 初始化

j=i+1 时，当前合并区间仅由原始 intervals[i] 构成，不变量成立。

### 相交时

若当前合并区间的右端点不小于 intervals[j] 的左端点，两者的并集仍是连续闭区间。

左端点无需改变，右端点取最大值，然后 j++，不变量仍然成立。

### 不相交时

若当前区间右端点小于 intervals[j] 的左端点，则由排序性质，任何下标不小于 j 的区间都不能与当前区间相交。

因此当前组已经合并完毕，可以加入 result，且不需要再访问组内其他区间。

### 终止

每组至少消费一个区间，i 严格向右移动。i==n 时所有区间均已处理，不会遗漏或重复输出，并且输出区间两两不相交，覆盖范围与原始区间完全相同。

## 7. 复杂度分析：双层 while 为什么是线性的？

设共有 n 个区间，最终得到 g 个互不相交的区间组。

- 每组内除起点外的区间只合并一次，共 n-g 次成功比较。
- 除最后一组外，每组结束需要一次失败比较，共 g-1 次失败比较。
- 最后一组在 j==n 时由短路求值直接结束，不再进行区间比较。

因此当 n>0 时，submerge 的调用总次数恰好为：

$$
(n-g)+(g-1)=n-1
$$

即使有两层 while，扫描部分也只需 $O(n)$。

| 阶段 | 时间复杂度 |
| --- | --- |
| sort 排序 | $O(n\log n)$ |
| 双指针扫描 | $O(n)$ |
| 保存结果 | $O(n)$ |
| 总体时间复杂度 | $O(n\log n)$ |

空间复杂度：

- 双指针扫描只使用常数个变量，额外工作空间 $O(1)$。
- 结果数组最多保存 n 个区间，占用 $O(n)$。
- 常见 std::sort 实现还需要 $O(\log n)$ 级别的排序调用栈（具体空间开销依实现而定）。
- 按包含输出结果的口径，整体空间为 $O(n)$。

原实现会排序 intervals 并修改每个组的首个区间。如果后续还需要原始输入，应先复制输入或将合并结果放入独立变量。

## 8. 常见边界情况与易错点

| 输入 | 输出 | 考点 |
| --- | --- | --- |
| [[1,2]] | [[1,2]] | 单个区间 |
| [[1,4],[4,5]] | [[1,5]] | 严格小于判断不相交 |
| [[1,4],[2,3]] | [[1,4]] | max 防止右端点缩小 |
| [[1,2],[2,3],[3,4]] | [[1,4]] | 连锁合并 |
| [[1,2],[3,4]] | [[1,2],[3,4]] | 所有区间互不相交 |
| [[1,3],[1,3],[1,3]] | [[1,3]] | 重复区间，不需要 set |
| [[0,0],[0,1],[2,2]] | [[0,1],[2,2]] | 零长度区间与端点 0 |
| [] | [] | 额外的健壮性测试（原题通常至少一个区间） |

常见错误：

- 尚未排序就使用只检查 a[1]<b[0] 的判断。
- 误将接触端点视为不相交（写成 <=）。
- 直接用 b[1] 覆盖右端点，而没有取 max。
- 合并完后仍然重新处理已经合并的区间。
- j==n 时访问 intervals[j]，或把 && 两侧的顺序颠倒。
- 在 i=j 时错误地额外加一，导致跳过区间。
- 合并空集合时没有处理边界。当前实现的外层 while 可以直接返回空结果。

## 9. 延伸解法：用 result.back() 作为当前区间

另一种常见写法是把结果数组的最后一个区间作为正在合并的区间。这不是替换本人的最终解法，而是作为同一思想的另一种表达。

```cpp
class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        vector<vector<int>> result;

        for (const auto& interval : intervals) {
            if (result.empty() || result.back()[1] < interval[0]) {
                result.push_back(interval);
            } else {
                result.back()[1] = max(result.back()[1], interval[1]);
            }
        }

        return result;
    }
};
```

其中 `result.back()` 返回最后一个 `vector<int>` 的引用，所以能直接修改右端点。`result.empty()` 放在 `||` 左侧，结果为空时会短路，不会访问不存在的末尾元素。

这种写法同样为 $O(n\log n)$ 时间、$O(n)$ 含输出空间。区别是它只排序原输入，不会修改原区间的端点。

## 10. 复盘与知识迁移

| 知识点 | 本题收获 |
| --- | --- |
| 引用传递 | 可以通过参数直接修改原对象 |
| 二维 vector | 每个内层 vector 表示一个区间 |
| set | 只负责去重，不会自动合并有重叠语义的对象 |
| sort | vector 字典序排序，按左端点组织区间 |
| 贪心 | 当前组遇到间隙就安全输出，不需要回溯 |
| 双指针 | i 标记当前组起点，j 标记下一个待处理区间 |
| 短路求值 | 防止未通过边界条件后继续访问数组 |
| 复杂度 | 看总操作次数，而不是只看循环层数 |

三次代码迭代：

1. 双层全比较 + set：发现引用传递错误。
2. 排序 + 半矩阵比较 + set：减少常数开销，仍然超时。
3. 排序 + 双指针跳过已处理区间：从 $O(n^2)$ 降为 $O(n\log n)$，通过测试。

以后遇到区间合并、覆盖、插入、调度等问题时，首先思考能否利用端点排序建立有序性；其次思考已处理的元素是否真的需要被再次访问。

<!-- 部署说明：
演示文件位于 docs/public/demos/leetcode/，链接通过 withBase 适配网站部署路径。
#overlap、#complexity、#scan 对应三个独立演示；无 hash 时显示全部。
Markdown 渲染器需要允许 iframe，若不允许请使用博客框架支持的嵌入组件。
-->
