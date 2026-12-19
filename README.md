# D-1 도서관

이상심리학 기말 전날 밤, 세 사람과 자정까지 공부하는 미연시 형식의 학습 게임이다.

플레이: https://smash-univ.app/D1-LIBRARY/

- 객관식, 단답형, 사례 진단, 약술형, 서술형 문제를 할 때마다 새로 섞어 만든다.
- 답을 고를 때 확실한지 아닌지를 함께 고른다. 확실하다고 하고 맞히면 호감도가 더 오른다.
- 과외 29개: 세 사람이 개념을 일본어로 설명하고, 한국어와 일본어 자막이 말에 맞춰 나온다. 끝까지 들으면 이벤트 장면이 열린다.
- 인물을 누르면 표정과 말로 반응한다.
- 틀린 문제는 오답 노트에 남고, 다시 풀어 맞히면 지워진다.
- 기록은 브라우저에만 저장된다.

공부용으로 만든 문제라 실제 진단이나 상담에 쓸 수 없다.

## 실행

```
python3 -m http.server 8803
```

## 만든 재료

그림, 음악, 목소리는 모두 AI로 만들었다. 등장인물과 학교는 지어낸 것이고, 실제 사람의 목소리를 흉내 내지 않았다.

- 그림: Z-Image-Turbo (Apache-2.0), 배경 지우기 BiRefNet (MIT)
- 음악: ACE-Step 1.5 (MIT). 캐릭터송의 마지막 소리 복원은 ScragVAE (MIT)
- 목소리: Built with Fish Audio (Fish Audio Community License)
- 글꼴: Jua, Dongle, Hachi Maru Pop, Kiwi Maru (SIL Open Font License)
