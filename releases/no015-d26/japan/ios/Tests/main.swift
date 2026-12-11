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
try FileManager.default.removeItem(at:url.deletingLastPathComponent());print("\(count) checks passed")
