from django.contrib.auth.models import User
from django.db import models
from django.conf import settings

class Post(models.Model):
    text = models.CharField(max_length=240)
    date = models.DateTimeField(auto_now=True)
    author = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )
    likes = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name="liked_posts",
        blank=True,
    )

    #counts likes
    def number_of_likes(self):
        return self.likes.count()


    def __str__(self):
        return self.text[0:100]
    

