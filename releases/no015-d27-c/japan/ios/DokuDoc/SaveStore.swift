import Foundation

// Local-only, atomic snapshot. No account, cloud service, or analytics.
struct SaveStore {
    let url: URL
    static let maxBytes = 1_048_576
    enum StoreError: Error { case invalidSnapshot }
    static func validated(_ data: Data) throws -> Data {
        guard data.count <= maxBytes,
              let root = try JSONSerialization.jsonObject(with: data) as? [String: Any],
              root["version"] as? Int == 1,
              root["edition"] as? String == "japan",
              let zone = root["zone"] as? String,
              ["forest", "mainland", "town", "beach", "sea", "museum"].contains(zone),
              root["observed"] is [String], root["master"] is [String],
              root["stock"] is [String: Any], root["avatar"] is [String: Any]
        else { throw StoreError.invalidSnapshot }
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
