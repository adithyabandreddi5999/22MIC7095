export class MinHeap<T> {
  private readonly items: T[] = [];

  constructor(private readonly compare: (left: T, right: T) => number) {}

  size(): number {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0];
  }

  push(value: T): void {
    this.items.push(value);
    this.bubbleUp(this.items.length - 1);
  }

  pop(): T | undefined {
    if (this.items.length === 0) {
      return undefined;
    }

    const top = this.items[0];
    const tail = this.items.pop();

    if (this.items.length > 0 && tail !== undefined) {
      this.items[0] = tail;
      this.bubbleDown(0);
    }

    return top;
  }

  toArray(): T[] {
    return [...this.items];
  }

  private bubbleUp(index: number): void {
    let currentIndex = index;
    while (currentIndex > 0) {
      const parentIndex = Math.floor((currentIndex - 1) / 2);
      if (this.compare(this.items[currentIndex], this.items[parentIndex]) >= 0) {
        break;
      }
      [this.items[currentIndex], this.items[parentIndex]] = [this.items[parentIndex], this.items[currentIndex]];
      currentIndex = parentIndex;
    }
  }

  private bubbleDown(index: number): void {
    let currentIndex = index;
    const length = this.items.length;

    while (true) {
      const leftIndex = currentIndex * 2 + 1;
      const rightIndex = currentIndex * 2 + 2;
      let smallest = currentIndex;

      if (leftIndex < length && this.compare(this.items[leftIndex], this.items[smallest]) < 0) {
        smallest = leftIndex;
      }

      if (rightIndex < length && this.compare(this.items[rightIndex], this.items[smallest]) < 0) {
        smallest = rightIndex;
      }

      if (smallest === currentIndex) {
        break;
      }

      [this.items[currentIndex], this.items[smallest]] = [this.items[smallest], this.items[currentIndex]];
      currentIndex = smallest;
    }
  }
}
