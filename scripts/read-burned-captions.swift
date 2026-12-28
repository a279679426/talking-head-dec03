import AVFoundation
import CoreGraphics
import Foundation
import Vision

let input = URL(fileURLWithPath: CommandLine.arguments[1])
let output = URL(fileURLWithPath: CommandLine.arguments[2])
let asset = AVURLAsset(url: input)
let duration = try await asset.load(.duration).seconds
let generator = AVAssetImageGenerator(asset: asset)
generator.appliesPreferredTrackTransform = true
generator.requestedTimeToleranceBefore = CMTime(seconds: 0.047, preferredTimescale: 600)
generator.requestedTimeToleranceAfter = generator.requestedTimeToleranceBefore
let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.recognitionLanguages = ["zh-Hans", "en-US"]
request.usesLanguageCorrection = false
var results: [[String: Any]] = []
for frame in 0..<Int(duration * 4) {
    let seconds = Double(frame) / 4.0
    guard let sample = try? await generator.image(at: CMTime(seconds: seconds, preferredTimescale: 600)) else { continue }
    let image = sample.image
    let area = CGRect(x: 0, y: Double(image.height) * 0.63, width: Double(image.width), height: Double(image.height) * 0.31)
    guard let strip = image.cropping(to: area) else { continue }
    try VNImageRequestHandler(cgImage: strip).perform([request])
    let lines = (request.results ?? []).compactMap { item -> [String: Any]? in
        guard let best = item.topCandidates(1).first, best.string.count >= 2 else { return nil }
        let rect = item.boundingBox
        let top = (area.minY + (1 - rect.maxY) * area.height) / Double(image.height)
        let bottom = (area.minY + (1 - rect.minY) * area.height) / Double(image.height)
        return ["text": best.string, "confidence": best.confidence, "top": top, "bottom": bottom,
                "left": rect.minX, "right": rect.maxX]
    }
    results.append(["time": seconds, "lines": lines])
}
try JSONSerialization.data(withJSONObject: results, options: [.prettyPrinted, .sortedKeys]).write(to: output, options: .atomic)
