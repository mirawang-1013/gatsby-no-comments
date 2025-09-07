interface ITaskQueueNode<ValueType> {
  value: ValueType
  next?: ITaskQueueNode<ValueType>
  prev?: ITaskQueueNode<ValueType>
}


export class TaskQueue<ValueType> {
  private head?: ITaskQueueNode<ValueType>
  private tail?: ITaskQueueNode<ValueType>;

  *[Symbol.iterator](): Iterator<ITaskQueueNode<ValueType>> {
    let currentHead = this.head
    while (currentHead) {
      yield currentHead
      currentHead = currentHead.next
    }
  }

  
  enqueue(task: ValueType): void {
    const newNode: ITaskQueueNode<ValueType> = {
      value: task,
    }
    if (this.tail) {
      this.tail.next = newNode
      newNode.prev = this.tail
    } else {
      this.head = newNode
    }

    this.tail = newNode
  }

  
  remove(taskNode: ITaskQueueNode<ValueType>): void {
    if (taskNode === this.head) {
      this.head = taskNode.next
      if (this.head) {
        this.head.prev = undefined
      } else {
        
        this.tail = undefined
      }
    } else {
      if (taskNode === this.tail) {
        this.tail = taskNode.prev
      } else {
        
        taskNode.next!.prev = taskNode.prev
      }
      
      taskNode.prev!.next = taskNode.next
    }
  }
}
