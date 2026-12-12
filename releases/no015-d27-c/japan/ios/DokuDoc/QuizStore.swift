import Foundation

// Quiz-lab progress for QL-007 (🧪 毒クイズラボ). Independent of the game save: this file
// only ever holds the quiz lab's own localStorage keys ("doku.quiz.lab.*"), so the game
// save format and its validator stay exactly as they were. Local only, atomic, no network.
struct QuizStore {
    let url: URL
    static let maxBytes = 512 * 1024
    static let maxKeys = 8
    static let maxValueBytes = 256 * 1024
    static let keyPrefix = "doku.quiz.lab."
    enum StoreError: Error { case invalidSnapshot }

    static func validated(_ data: Data) throws -> Data {
        guard data.count <= maxBytes,
              let root = try JSONSerialization.jsonObject(with: data) as? [String: Any],
              root["version"] as? Int == 1,
              let items = root["items"] as? [String: String],
              items.count <= maxKeys
        else { throw StoreError.invalidSnapshot }
        for (key, value) in items {
            guard key.hasPrefix(keyPrefix), key.count <= 64, value.utf8.count <= maxValueBytes,
                  let parsed = try? JSONSerialization.jsonObject(with: Data(value.utf8)),
                  parsed is [String: Any]
            else { throw StoreError.invalidSnapshot }
        }
        return data
    }

    func read() -> Data? {
        guard let data = try? Data(contentsOf: url, options: .mappedIfSafe) else { return nil }
        return try? Self.validated(data)
    }

    func write(_ data: Data) throws {
        let valid = try Self.validated(data)
        if read() == valid { return }
        try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        try valid.write(to: url, options: .atomic)
    }
}
