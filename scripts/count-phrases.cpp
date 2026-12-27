// Offline evidence counter for short collocations. Build with a C++17 compiler.
// Inputs are aligned lines and a bilingual token list. No sentences are exported.
#include <algorithm>
#include <array>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;
using Token = uint32_t;
using Pair = array<Token, 6>;
struct Hash {
    size_t operator()(const Pair &k) const {
        size_t h = 0;
        for (Token x : k)
            h = h * 1000003 + x;
        return h;
    }
};
struct Evidence {
    uint32_t total = 0;
    uint32_t contexts = 0;
};
struct Word {
    Token id;
    uint32_t hash;
    bool capital;
};
// Detect a probable missing word on either edge in either language.
// A Boyer-Moore residue is a lower bound on repetitions of the same neighbor.
struct Boundary {
    array<pair<uint32_t, int>, 4> votes{};
    int count = 0;
    void observe(int side, const vector<Word> &words, int index, const unordered_set<Token> &ignore) {
        auto &[word, n] = votes[side];
        if (index < 0 || index >= int(words.size()) || ignore.count(words[index].id) || !words[index].hash) {
            if (n)
                --n;
            return;
        }
        uint32_t h = words[index].hash;
        if (!n)
            word = h;
        n += word == h ? 1 : -1;
    }
};
struct Index {
    unordered_map<string, Token> codes;
    vector<string> words = {""};
    Token add(const string &s) {
        auto result = codes.emplace(s, words.size());
        if (result.second)
            words.push_back(s);
        return result.first->second;
    }
    void parse(const string &s, vector<Word> &result) const {
        result.clear();
        string token;
        bool separator = false;
        for (size_t i = 0; i < s.size();) {
            char c = s[i];
            if (!isletter(c)) {
                if (c != ' ' && c != '\t' && c != '\r')
                    separator = true;
                ++i;
                continue;
            }
            if (separator && !result.empty())
                result.push_back({0, 0, false});
            separator = false;
            token.clear();
            uint32_t hash = 0;
            while (i < s.size() && isletter(s[i])) {
                char letter = s[i++] | 32;
                token += letter;
                hash = hash * 31 + letter;
            }
            const auto it = codes.find(token);
            result.push_back({it == codes.end() ? 0 : it->second, hash, c >= 'A' && c <= 'Z'});
        }
    }
    static bool isletter(char c) { return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'); }
};
int main(int argc, char **argv) {
    if (argc < 3) {
        cerr << "Provide anchors.tsv and paired file prefix or choices.tsv and prefixes\n";
        return 1;
    }
    ifstream lex(argv[1]);
    string base = argv[2];
    if (!lex)
        return 2;
    Index en, id;
    vector<vector<Token>> translations(1);
    string line, target;
    while (getline(lex, line)) {
        istringstream record(line);
        string w;
        record >> w;
        Token key = en.add(w);
        translations.resize(en.words.size());
        while (record >> w)
            translations[key].push_back(id.add(w));
    }
    unordered_set<Token> skip, mid, links;
    for (auto s : {"the",     "a",  "an",   "of",   "to",      "at",    "from",    "on",
                   "in",      "by", "for",  "with", "and",     "or",    "without", "against",
                   "between", "as", "into", "over", "through", "about", "under"})
        mid.insert(en.add(s));
    skip = mid;
    for (auto s :
         {"am",    "is",    "are",   "was",    "were",   "be",         "been",  "being",     "has",
          "had",   "have",  "did",   "do",     "does",   "doing",      "i",     "he",        "his",
          "she",   "her",   "we",    "me",     "you",    "my",         "your",  "him",       "its",
          "it",    "our",   "their", "they",   "them",   "us",         "this",  "that",      "these",
          "those", "which", "whose", "who",    "whom",   "where",      "what",  "when",      "how",
          "why",   "there", "here",  "http",   "www",    "https",      "com",   "html",      "if",
          "but",   "can",   "could", "will",   "would",  "must",       "may",   "might",     "should",
          "shall", "than",  "not",   "any",    "one",    "two",        "three", "more",      "some",
          "other", "very",  "most",  "such",   "so",     "many",       "all",   "every",     "each",
          "both",  "then",  "no",    "also",   "just",   "whether",    "out",   "only",      "much",
          "even",  "still", "now",   "too",    "during", "because",    "while", "before",    "after",
          "until", "up",    "down",  "per",    "via",    "etc",        "like",  "including", "another",
          "newer", "first", "last",  "second", "few",    "particular", "own",   "next",      "several"})
        skip.insert(en.add(s));
    for (auto s : {"yang",  "dari",     "untuk",   "di",   "pada",    "dengan", "atau",
                   "dan",   "terhadap", "ke",      "akan", "dalam",   "oleh",   "antara",
                   "tanpa", "secara",   "tentang", "bagi", "sebagai", "atas",   "melalui"})
        links.insert(id.add(s));
    translations.resize(en.words.size());
    vector<Word> a, b;
    vector<uint64_t> loc(id.words.size());
    vector<uint64_t> matches(64);
    unordered_map<Pair, Evidence, Hash> counts;
    unordered_map<Pair, Boundary, Hash> boundaries;
    const bool check = argc > 3;
    if (check) {
        ifstream choices(base);
        if (!choices)
            return 2;
        while (getline(choices, line)) {
            istringstream record(line);
            string source, dest;
            getline(record, source, '\t');
            getline(record, dest, '\t');
            en.parse(source, a);
            id.parse(dest, b);
            if (a.size() < 2 || b.size() < 2)
                return 6;
            boundaries[{a.front().id, a.size() == 3 ? a[1].id : 0, a.back().id, b.front().id,
                        b.size() == 3 ? b[1].id : 0, b.back().id}] = {};
        }
    }
    for (int arg = check ? 3 : 2; arg < argc; arg++) {
        string input = argv[arg];
        ifstream english(input + ".en"), indo(input + ".id");
        if (!english || !indo)
            return 2;
        size_t pairs = 0, used = 0;
        while (getline(english, line)) {
            if (!getline(indo, target))
                return 3;
            pairs++;
            if (line.size() < 4 || target.size() < 4 || line.size() > 380 || target.size() > 380 ||
                line == target)
                continue;
            en.parse(line, a);
            id.parse(target, b);
            const int m = a.size(), n = b.size();
            if (m > 62 || n > 62 || m < 1 || n < 1 || max(m, n) > 2 * min(m, n) + 3)
                continue;
            used++;
            for (int j = 0; j < n; ++j)
                if (b[j].id)
                    loc[b[j].id] |= 1ULL << j;
            for (int i = 0; i < m; ++i) {
                uint64_t bits = 0;
                Token e = a[i].id;
                for (Token v : translations[e])
                    if (loc[v]) {
                        bits |= loc[v];
                    }
                matches[i] = (e && skip.count(e) == 0 && (!i || !a[i].capital)) ? bits : 0;
            }
            for (int j = 0; j < n; ++j)
                loc[b[j].id] = 0;
            auto add = [&](int i, int length, int j, int width) {
                if (j < 0 || j + width > n)
                    return;
                const Token x = a[i].id, z = a[i + length - 1].id;
                const Token y = b[j].id, t = b[j + width - 1].id;
                if (x == z || y == t || links.count(y) || links.count(t))
                    return;
                const Pair p = {x, length == 3 ? a[i + 1].id : 0, z, y, width == 3 ? b[j + 1].id : 0, t};
                if (check) {
                    auto it = boundaries.find(p);
                    if (it == boundaries.end())
                        return;
                    Boundary &edge = it->second;
                    ++edge.count;
                    edge.observe(0, a, i - 1, skip);
                    edge.observe(1, a, i + length, skip);
                    edge.observe(2, b, j - 1, links);
                    edge.observe(3, b, j + width, links);
                    return;
                }
                uint32_t ctx = 1;
                for (int k = max(0, i - 3); k < i; k++)
                    ctx = ctx * 1000003 + a[k].hash;
                for (int k = i + length; k < min(m, i + length + 3); k++)
                    ctx = ctx * 1000003 + a[k].hash;
                auto &ev = counts[p];
                ++ev.total;
                ev.contexts |= 1U << ((ctx * 2654435769U) >> 27);
            };
            for (int i = 0; i + 1 < m; i++) {
                if (!matches[i])
                    continue;
                for (int l = 2; l <= 3 && i + l <= m; l++) {
                    uint64_t right = matches[i + l - 1];
                    if (!right)
                        continue;
                    if (l == 3 && !mid.count(a[i + 1].id)) {
                        uint64_t middle = matches[i + 1];
                        if (!middle)
                            continue;
                        uint64_t starts = (matches[i] | middle | right);
                        starts &= (starts >> 1) & (starts >> 2);
                        for (; starts; starts &= starts - 1) {
                            int j = __builtin_ctzll(starts);
                            uint64_t mask = 7ULL << j;
                            if ((matches[i] & mask) && (middle & mask) && (right & mask) &&
                                __builtin_popcountll((matches[i] | middle) & mask) >= 2 &&
                                __builtin_popcountll((matches[i] | right) & mask) >= 2 &&
                                __builtin_popcountll((middle | right) & mask) >= 2)
                                add(i, 3, j, 3);
                        }
                        continue;
                    }
                    for (int gap : {1, 2}) {
                        uint64_t starts = (matches[i] & (right >> gap)) | (right & (matches[i] >> gap));
                        for (; starts; starts &= starts - 1) {
                            int j = __builtin_ctzll(starts);
                            if (gap == 1 || links.count(b[j + 1].id))
                                add(i, l, j, gap + 1);
                        }
                    }
                }
            }
        }
        if (getline(indo, target))
            return 4;
        cout << input << " " << pairs << " lines, " << used << " eligible, " << counts.size() << " candidates"
             << endl;
    }
    if (check) {
        ofstream out(base + ".edges");
        for (const auto &[p, edge] : boundaries) {
            if (!edge.count)
                return 7;
            out << en.words[p[0]] << " ";
            if (p[1])
                out << en.words[p[1]] << " ";
            out << en.words[p[2]] << "\t" << edge.count;
            for (const auto &vote : edge.votes)
                out << "\t" << vote.second;
            out << "\n";
        }
        return out.good() ? 0 : 5;
    }
    ofstream out(base + ".tsv");
    for (const auto &[p, ev] : counts) {
        out << en.words[p[0]] << " ";
        if (p[1])
            out << en.words[p[1]] << " ";
        out << en.words[p[2]] << "\t" << id.words[p[3]] << " ";
        if (p[4])
            out << id.words[p[4]] << " ";
        out << id.words[p[5]] << "\t" << ev.total << "\t" << ev.contexts << "\n";
    }
    return out.good() ? 0 : 5;
}
