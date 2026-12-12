import Foundation
let url = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathComponent("save-v1.json")
let store = SaveStore(url: url)
var count = 0
func check(_ name: String, _ value: Bool) { precondition(value, name); count += 1; print("PASS \(name)") }
func data(_ s: String) -> Data { Data(s.utf8) }
let first = data("""
{"version":1,"edition":"japan","zone":"forest","observed":["habu"],"master":[],"stock":{"guide":1},"avatar":{"name":"探検家"},"locale":"ja"}
""")
let second = data("""
{"version":1,"edition":"japan","zone":"sea","observed":["habu"],"master":["habu"],"stock":{"guide":2},"avatar":{"name":"海の冒険者"},"locale":"en"}
""")
check("empty store",store.read() == nil)
try store.write(first); check("atomic write/read",store.read() == first)
check("new instance restores unicode bytes",SaveStore(url:url).read() == first)
try store.write(second); check("updated progress",store.read() == second)
try store.write(second); check("identical repeat",store.read() == second)
for (name,invalid) in [("foreign edition",data("""
{"version":1,"edition":"development","zone":"forest","observed":[],"master":[],"stock":{},"avatar":{}}
""")),("foreign zone",data("""
{"version":1,"edition":"japan","zone":"amazon","observed":[],"master":[],"stock":{},"avatar":{}}
""")),("malformed JSON",data("broken")),("unsupported version",data("{\"version\":2}")),("missing fields",data("{\"version\":1}")),("oversized",Data(repeating: 32,count:SaveStore.maxBytes+1))] {
 var rejected = false; do { try store.write(invalid) } catch { rejected = true }; check("reject \(name)",rejected); check("preserve last good after \(name)",store.read()==second)
}
try data("invalid").write(to:url);check("corrupt snapshot ignored",store.read()==nil)
try store.write(first);check("recover corrupt snapshot",store.read()==first)

// ---- quiz-lab store (QL-007): a separate file, its own key namespace ----
let qurl = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathComponent("quiz-v1.json")
let qstore = QuizStore(url: qurl)
let q1 = data("{\"version\":1,\"items\":{\"doku.quiz.lab.QL006\":\"{\\\"QL-1-001\\\":{\\\"attempts\\\":1,\\\"correct\\\":1,\\\"unassisted\\\":1}}\"}}")
check("quiz store starts empty", qstore.read() == nil)
try qstore.write(q1); check("quiz store writes and reads", qstore.read() == q1)
check("quiz store restores in a new instance", QuizStore(url: qurl).read() == q1)
check("quiz store leaves the game save untouched", store.read() == first)
for (name, invalid) in [("game-save shaped payload", data("{\"version\":1,\"edition\":\"japan\",\"zone\":\"forest\",\"observed\":[],\"master\":[],\"stock\":{},\"avatar\":{}}")), ("foreign key", data("{\"version\":1,\"items\":{\"poison-world-001\":\"{}\"}}")), ("non-object history", data("{\"version\":1,\"items\":{\"doku.quiz.lab.QL006\":\"[1,2]\"}}")), ("unsupported version", data("{\"version\":2,\"items\":{}}")), ("oversized", Data(repeating: 32,count:QuizStore.maxBytes+1))] {
 var rejected = false; do { try qstore.write(invalid) } catch { rejected = true }
 check("reject quiz \(name)", rejected); check("quiz keeps last good after \(name)", qstore.read() == q1)
}
try FileManager.default.removeItem(at:url.deletingLastPathComponent())
try? FileManager.default.removeItem(at:qurl.deletingLastPathComponent())
print("\(count) checks passed")
