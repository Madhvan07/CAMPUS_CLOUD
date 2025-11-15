from django.db import models
from accounts.models import UserProfile

class Message(models.Model):
    sender = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='sent_messages')
    receiver = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='received_messages')
    subject = models.CharField(max_length=200, blank=True, null=True)
    content = models.TextField()
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"From: {self.sender.user.get_full_name()} To: {self.receiver.user.get_full_name()}"
    
    class Meta:
        verbose_name = "Message"
        verbose_name_plural = "Messages"
        ordering = ['-created_at']
    
    def mark_as_read(self):
        from django.utils import timezone
        if not self.is_read:
            self.is_read = True
            self.read_at = timezone.now()
            self.save()

class MessageThread(models.Model):
    participants = models.ManyToManyField(UserProfile, related_name='message_threads')
    last_message = models.ForeignKey(Message, on_delete=models.SET_NULL, null=True, blank=True, related_name='thread')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        participant_names = [p.user.get_full_name() for p in self.participants.all()]
        return f"Thread: {' - '.join(participant_names)}"
    
    class Meta:
        verbose_name = "Message Thread"
        verbose_name_plural = "Message Threads"
        ordering = ['-updated_at']
    
    def get_unread_count(self, user):
        return Message.objects.filter(
            thread=self,
            receiver=user,
            is_read=False
        ).count()
