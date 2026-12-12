# D28-J の CI ゲート（ workflow へ貼る差分）

GitHub App には `workflows` 権限が無いため、`.github/workflows/ios-testflight.yml` の変更は
ブランチへ push できません。以下の2ステップを、`tests` ジョブの
「D28-I regional music and water positioning contracts」の**直前**と、
「D28-H offline audio contracts」の**直前**に貼ってください（Safari からのコミットでOK）。

## 1. `tests` ジョブ：録音と骨格の node 契約テスト

```yaml
      - name: D28-J recorded nature beds (payload + mixer)
        run: |
          set -euo pipefail
          node quiz/test-audio-d28j.cjs | tee "$RUNNER_TEMP/testlogs/d28j-audio.log"
          grep -q '28 PASS 0 FAIL' "$RUNNER_TEMP/testlogs/d28j-audio.log"

      - name: D28-J skinned barracuda contracts
        run: |
          set -euo pipefail
          node quiz/test-barracuda-d28j.cjs | tee "$RUNNER_TEMP/testlogs/d28j-barracuda.log"
          grep -q '9 PASS 0 FAIL' "$RUNNER_TEMP/testlogs/d28j-barracuda.log"
```

## 2. `tests` ジョブ：樹木・骨格・録音の WebGL 回帰

```yaml
      - name: D28-J trees, skinned barracuda and recorded ambience (SwiftShader WebGL)
        run: |
          set -euo pipefail
          cd "$RELEASE_DIR/japan/web"
          python3 test_d28j.py 8896 japan | tee "$RUNNER_TEMP/testlogs/d28j.log"
          grep -q ' 0 FAIL' "$RUNNER_TEMP/testlogs/d28j.log"
```

いずれも Secrets 不要・追加コストなし（既存の `tests` ランナー内）。ローカルでは
`node quiz/test-audio-d28j.cjs`、`node quiz/test-barracuda-d28j.cjs`、
`cd releases/no015-d27-c/japan/web && python3 test_d28j.py 9201 japan` で同じ確認ができます。
